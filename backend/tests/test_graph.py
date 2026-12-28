from datetime import datetime

import pytest

from services import ai, answer_cache
from services.chatbot import graph
from services.chatbot.RagServices import NO_ANSWER, Passage

HINDI = "फीस कब भरनी है?"
HINDI_ANSWER = "फीस 15 जनवरी तक भरनी है।"
ENGLISH = "When are the fees due?"


def passage(text="Fees are due on 15 January"):
    return Passage(
        kind="document", id="1", title="Fees", text=text, category="Notice",
        date=datetime(2027, 1, 1), is_notice=True, similarity=0.7, score=0.7,
    )


@pytest.fixture
def bot(monkeypatch):
    """Runs the real graph with a fake database, cache and AI provider."""

    class Bot:
        found = {}  # search text -> passages
        answers = []  # what the model writes, in order
        english = ENGLISH
        translated_answer = HINDI_ANSWER
        times_asked = 1
        cached = None
        searches, saved = [], []

        def ask(self, question):
            return graph.answer_message(None, "workspace", 1, question)

    bot = Bot()
    bot.searches, bot.saved, bot.answers = [], [], []

    def value(result):
        if isinstance(result, Exception):
            raise result
        return result

    def retrieve(_db, text, _workspace_id):
        bot.searches.append(text)
        return value(bot.found.get(text, []))

    monkeypatch.setattr(graph.rag_service, "retrieve", retrieve)
    monkeypatch.setattr(graph.rag_service, "cache_ttl", lambda *_: 60)
    monkeypatch.setattr(graph, "_count_question", lambda *_: bot.times_asked)
    monkeypatch.setattr(answer_cache, "get", lambda *_: bot.cached)
    monkeypatch.setattr(answer_cache, "put", lambda *args: bot.saved.append(args[3]["answer"]))
    monkeypatch.setattr(ai, "complete", lambda *_, **__: ai.Reply(value(bot.answers.pop(0)), "m"))
    monkeypatch.setattr(ai, "translate_to_english", lambda _: value(bot.english))
    monkeypatch.setattr(ai, "translate_like_question", lambda *_: value(bot.translated_answer))
    return bot


def test_direct_answer_needs_no_translation(bot):
    bot.found, bot.answers = {HINDI: [passage()]}, [HINDI_ANSWER]
    result = bot.ask(HINDI)
    assert result["reply"] == HINDI_ANSWER
    assert result["model"] == "m"
    assert bot.searches == [HINDI]
    assert "translation_tried" not in result


def test_missed_search_is_repeated_in_english(bot):
    bot.found, bot.answers = {ENGLISH: [passage()]}, [HINDI_ANSWER]
    result = bot.ask(HINDI)
    assert result["reply"] == HINDI_ANSWER
    assert bot.searches == [HINDI, ENGLISH]


def test_passages_without_the_answer_also_trigger_the_english_search(bot):
    bot.found = {HINDI: [passage("Library hours")], ENGLISH: [passage()]}
    bot.answers = [NO_ANSWER, HINDI_ANSWER]
    assert bot.ask(HINDI)["reply"] == HINDI_ANSWER


def test_same_passages_are_not_sent_to_the_model_twice(bot):
    same = [passage("Library hours")]
    bot.found, bot.answers = {HINDI: same, ENGLISH: same}, [NO_ANSWER]
    result = bot.ask(HINDI)
    assert result["escalation_reason"] == "no_answer_in_documents"
    assert result["passages"] == same


@pytest.mark.parametrize("english", [HINDI, ai.AIServiceError("down")])
def test_goes_to_a_person_when_translation_does_not_help(bot, english):
    bot.english = english
    result = bot.ask(HINDI)
    assert result["escalation_reason"] == "no_match"
    assert "टीम" in result["reply"]
    assert bot.searches == [HINDI]


def test_answer_in_the_wrong_language_is_translated_and_cached(bot):
    bot.found, bot.answers, bot.times_asked = {HINDI: [passage()]}, ["Due on 15 January."], 2
    assert bot.ask(HINDI)["reply"] == HINDI_ANSWER
    assert bot.saved == [HINDI_ANSWER]


def test_untranslated_answer_is_kept_but_not_cached(bot):
    bot.found, bot.answers, bot.times_asked = {HINDI: [passage()]}, ["Due on 15 January."], 2
    bot.translated_answer = ai.AIServiceError("down")
    assert bot.ask(HINDI)["reply"] == "Due on 15 January."
    assert bot.saved == []


def test_cached_answer_skips_the_search(bot):
    bot.cached = {"answer": HINDI_ANSWER, "similarity": 0.7}
    result = bot.ask(HINDI)
    assert result["from_cache"] and result["reply"] == HINDI_ANSWER
    assert bot.searches == []


def test_provider_failure_goes_to_a_person(bot):
    bot.found = {ENGLISH: ai.AIServiceError("bad token")}
    result = bot.ask(ENGLISH)
    assert (result["escalation_reason"], result["error"]) == ("ai_unavailable", "bad token")


def test_guardrails_and_human_requests_stop_early(bot):
    blocked = bot.ask("buy now http://spam.example")
    assert blocked["guardrail_flags"] == ["spam_detected"]
    person = bot.ask("Talk to a human")
    assert person["escalation_reason"] == "human_requested"
    assert "question_key" not in person
    assert bot.searches == []

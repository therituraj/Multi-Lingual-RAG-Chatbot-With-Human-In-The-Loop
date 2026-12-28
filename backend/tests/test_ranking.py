from datetime import datetime, timedelta

from services.chatbot.RagServices import Passage, rank, recency_bonus

NOW = datetime(2027, 1, 10)


def passage(name, similarity, days_old, is_notice=True):
    date = NOW - timedelta(days=days_old)
    return Passage(
        kind="document", id=name, title=name, text="", category="", date=date,
        is_notice=is_notice, similarity=similarity,
        score=similarity + recency_bonus(date, is_notice, NOW),
    )


def names(passages):
    return [p.id for p in rank(passages)]


def test_new_notice_beats_an_old_one_that_matches_slightly_better():
    assert names([passage("2025", 0.777, 730), passage("2027", 0.768, 3)]) == ["2027", "2025"]


def test_new_notice_on_another_topic_does_not_displace_the_answer():
    assert names([passage("answer", 0.70, 365), passage("unrelated", 0.52, 0)]) == ["answer"]


def test_unrelated_passages_are_dropped():
    assert names([passage("weather", 0.42, 0)]) == []


def test_reference_documents_barely_depend_on_age():
    assert recency_bonus(NOW, False, NOW) < recency_bonus(NOW, True, NOW) / 4

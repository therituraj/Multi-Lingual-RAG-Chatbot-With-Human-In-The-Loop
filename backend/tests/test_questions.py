import pytest

from utils.questions import detect_language, question_key, same_script


@pytest.mark.parametrize(
    "first, second",
    [
        ("What is the B.Tech fee?", "  what is   the b.tech FEE "),
        ("फीस की अंतिम तिथि क्या है?", "फीस की अंतिम तिथि क्या है।"),
    ],
)
def test_same_question_typed_differently_shares_a_key(first, second):
    assert question_key(first) == question_key(second)


@pytest.mark.parametrize(
    "first, second",
    [
        ("What is the last date for B.Tech fees?", "What is the last date for M.Tech fees?"),
        ("Semester 3 result date?", "Semester 5 result date?"),
        ("C course", "C++ course"),
        ("फीस कब है", "फीस कहाँ है"),
    ],
)
def test_different_questions_never_share_a_key(first, second):
    assert question_key(first) != question_key(second)


@pytest.mark.parametrize(
    "text, language",
    [
        ("When is the exam?", "en"),
        ("exam kab hai", "en"),
        ("B.Tech की फीस कितनी है?", "hi"),
        ("கட்டணம் எவ்வளவு?", "ta"),
        ("পরীক্ষা কবে?", "bn"),
        ("123 ?", "en"),
    ],
)
def test_detect_language(text, language):
    assert detect_language(text) == language


@pytest.mark.parametrize(
    "answer, question, expected",
    [
        ("फीस 15 जनवरी तक भरनी है।", "फीस कब है?", True),
        ("B.Tech CSE की फीस https://college.example/fees-and-payments पर है", "फीस?", True),
        ("Fees are due on 15 January.", "फीस कब है?", False),
        ("फीस 15 जनवरी तक है", "fees kab hai?", False),
        ("15/01/2027", "फीस कब है?", True),
    ],
)
def test_same_script(answer, question, expected):
    assert same_script(answer, question) is expected

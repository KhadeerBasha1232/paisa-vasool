"""The arithmetic behind the bill checker."""

from app.game.bill_check import Bill, Charge, Line, check, read, read_offer


def kinds(bill):
    return {finding["kind"]: finding["amount"] for finding in check(bill)}


def test_a_correct_bill_has_nothing_to_ask_about():
    items = [Line("Dosa", 160, 2, 80), Line("Coffee", 40)]
    taxes = [Charge("CGST", 5, 2.5), Charge("SGST", 5, 2.5)]
    assert check(Bill(items, taxes, total=210)) == []
    assert check(Bill(items, taxes, total=200)) == [], "tax already inside the prices"
    assert check(Bill(items, taxes, discount=20, total=190)) == []


def test_every_kind_of_mistake_is_found_with_its_amount():
    items = [Line("Dosa", 200, 2, 80), Line("Water", 20), Line("water", 20)]
    charges = [Charge("Service charge", 24), Charge("GST", 30, 5)]
    found = kinds(Bill(items, charges, total=394))
    assert found == {"line": 40, "twice": 20, "service": 24, "tax": 16.8, "sum": 100}


def test_unreadable_values_are_left_out():
    bill = read({"items": [{"name": "Tea", "amount": 10}, {"name": "?"}, "x"], "total": "10"})
    assert bill == Bill([Line("Tea", 10)])
    assert check(bill) == []


def test_an_offer_is_split_into_certain_and_uncertain_pay():
    offer = read_offer(
        {"yearly_total": 800_000, "variable_pay": 80_000, "one_time_pay": 50_000,
         "retirement_parts": [{"name": "PF", "amount": 25_000}, {"amount": 15_000}]}
    )  # fmt: skip
    assert offer.fixed == 630_000
    assert read_offer({"yearly_total": 100, "variable_pay": 100}) is None

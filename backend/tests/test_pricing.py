"""Tests for the pricing engine."""

from app.services.pricing import PricingInput, calculate_price, estimate_labor_time


def test_estimate_labor_time_basic():
    inp = PricingInput(
        estimated_volume_cuyd=2.0,
        estimated_weight_lbs=100.0,
        has_stairs=False,
        floor_number=1,
        carry_distance_ft=0,
        needs_disassembly=False,
    )
    # base(15) + volume(2*10=20) + weight(max(0, (100-200)*0.05)=0) = 35
    assert estimate_labor_time(inp) == 35


def test_estimate_labor_time_with_stairs():
    inp = PricingInput(
        estimated_volume_cuyd=1.0,
        estimated_weight_lbs=100.0,
        has_stairs=True,
        floor_number=3,
        carry_distance_ft=0,
        needs_disassembly=False,
    )
    # base(15) + volume(10) + stairs((3-1)*5=10) = 35
    assert estimate_labor_time(inp) == 35


def test_estimate_labor_time_with_disassembly():
    inp = PricingInput(
        estimated_volume_cuyd=1.0,
        estimated_weight_lbs=100.0,
        has_stairs=False,
        floor_number=1,
        carry_distance_ft=0,
        needs_disassembly=True,
    )
    # base(15) + volume(10) + disassembly(15) = 40
    assert estimate_labor_time(inp) == 40


def test_estimate_labor_time_heavy_items():
    inp = PricingInput(
        estimated_volume_cuyd=1.0,
        estimated_weight_lbs=500.0,
        has_stairs=False,
        floor_number=1,
        carry_distance_ft=0,
        needs_disassembly=False,
    )
    # base(15) + volume(10) + weight((500-200)*0.05=15) = 40
    assert estimate_labor_time(inp) == 40


def test_calculate_price_basic():
    inp = PricingInput(
        estimated_volume_cuyd=2.0,
        estimated_weight_lbs=200.0,
        has_stairs=False,
        floor_number=1,
        carry_distance_ft=0,
        needs_disassembly=False,
    )
    result = calculate_price(inp)

    # labor_time = 15 + 2*10 + 0 = 35 min
    assert result.labor_time_min == 35
    # base_labor = 200 * 35 = 7000
    assert result.base_labor_charge == 7000
    # volume = 2.0 * 3500 = 7000
    assert result.volume_charge == 7000
    # weight = 200 * 15 = 3000
    assert result.weight_charge == 3000
    # distance = 10.0 * 150 = 1500
    assert result.distance_charge == 1500
    # access = 0
    assert result.access_surcharge == 0
    # subtotal = 7000 + 7000 + 3000 + 1500 + 0 = 18500
    # platform_fee = round(18500 * 0.20) = 3700
    assert result.platform_fee == 3700
    # disposal = 2.0 * 2000 = 4000
    assert result.disposal_cost == 4000
    # customer_price = 18500 + 3700 + 4000 = 26200
    assert result.customer_price == 26200


def test_calculate_price_with_access_surcharges():
    inp = PricingInput(
        estimated_volume_cuyd=1.0,
        estimated_weight_lbs=100.0,
        has_stairs=True,
        floor_number=3,
        carry_distance_ft=150,
        needs_disassembly=True,
    )
    result = calculate_price(inp)

    # stairs: (3-1) * 2500 = 5000
    # carry: ((150-50) // 50) * 1500 = 2 * 1500 = 3000
    # disassembly: 4000
    assert result.access_surcharge == 5000 + 3000 + 4000  # 12000


def test_calculate_price_minimum_enforced():
    inp = PricingInput(
        estimated_volume_cuyd=0.1,
        estimated_weight_lbs=5.0,
        has_stairs=False,
        floor_number=1,
        carry_distance_ft=0,
        needs_disassembly=False,
    )
    result = calculate_price(inp)

    # Very small job should hit the minimum price of $99 (9900 cents)
    assert result.customer_price == 9900


def test_calculate_price_all_cents():
    """Verify all monetary values are integers (cents)."""
    inp = PricingInput(
        estimated_volume_cuyd=3.5,
        estimated_weight_lbs=350.0,
        has_stairs=True,
        floor_number=2,
        carry_distance_ft=100,
        needs_disassembly=True,
    )
    result = calculate_price(inp)

    assert isinstance(result.base_labor_charge, int)
    assert isinstance(result.volume_charge, int)
    assert isinstance(result.weight_charge, int)
    assert isinstance(result.distance_charge, int)
    assert isinstance(result.access_surcharge, int)
    assert isinstance(result.platform_fee, int)
    assert isinstance(result.disposal_cost, int)
    assert isinstance(result.customer_price, int)

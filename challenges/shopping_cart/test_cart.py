from cart import ShoppingCart

def test_total_includes_quantity():
    cart = ShoppingCart(); cart.add("Keyboard", 50, 2)
    assert cart.total() == 100


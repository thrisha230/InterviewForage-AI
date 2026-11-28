class ShoppingCart:
    def __init__(self):
        self.items = []

    def add(self, name: str, price: float, quantity: int = 1) -> None:
        if quantity <= 0:
            raise ValueError("quantity must be positive")
        self.items.append({"name": name, "price": price, "quantity": quantity})

    def total(self) -> float:
        # There is an intentional bug for the candidate to investigate.
        return sum(item["price"] for item in self.items)


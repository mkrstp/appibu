class InputItems {
    constructor() {
        this.items = [];
    }

    render() {
        const container = document.createElement('div');
        container.innerHTML = `
            <h1>Input New Items</h1>
            <form id="input-items-form">
                <label for="item-name">Item Name:</label>
                <input type="text" id="item-name" required>
                <label for="item-quantity">Quantity:</label>
                <input type="number" id="item-quantity" required>
                <button type="submit">Add Item</button>
            </form>
            <div id="message"></div>
        `;

        const form = container.querySelector('#input-items-form');
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            this.addItem();
        });

        return container;
    }

    addItem() {
        const itemName = document.getElementById('item-name').value;
        const itemQuantity = document.getElementById('item-quantity').value;

        if (itemName && itemQuantity) {
            this.items.push({ name: itemName, quantity: itemQuantity });
            document.getElementById('message').innerText = `Added ${itemQuantity} of ${itemName}`;
            document.getElementById('input-items-form').reset();
        }
    }
}

export default InputItems;
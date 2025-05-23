class Menu {
    constructor() {
        this.menuElement = document.createElement('nav');
        this.render();
    }

    render() {
        this.menuElement.innerHTML = `
            <button id="sell-items">Sell Items</button>
            <button id="input-items">Input Items</button>
            <button id="view-stock">View Stock</button>
        `;
        document.body.appendChild(this.menuElement);
        this.addEventListeners();
    }

    addEventListeners() {
        document.getElementById('sell-items').addEventListener('click', () => {
            this.navigateTo('SellItems');
        });
        document.getElementById('input-items').addEventListener('click', () => {
            this.navigateTo('InputItems');
        });
        document.getElementById('view-stock').addEventListener('click', () => {
            this.navigateTo('ViewStock');
        });
    }

    navigateTo(component) {
        // Logic to navigate to the respective component
        console.log(`Navigating to ${component}`);
        // Here you would typically render the component
    }
}

export default Menu;
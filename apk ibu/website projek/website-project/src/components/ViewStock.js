class ViewStock {
    constructor() {
        this.stockItems = [];
    }

    render() {
        const container = document.createElement('div');
        container.className = 'view-stock';

        const title = document.createElement('h1');
        title.textContent = 'Current Stock';
        container.appendChild(title);

        const stockList = document.createElement('ul');
        this.stockItems.forEach(item => {
            const listItem = document.createElement('li');
            listItem.textContent = item;
            stockList.appendChild(listItem);
        });

        container.appendChild(stockList);
        return container;
    }

    updateStock(items) {
        this.stockItems = items;
    }
}

export default ViewStock;
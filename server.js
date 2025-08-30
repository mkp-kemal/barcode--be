// Existing imports and setup
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const bodyParser = require('body-parser');
const app = express();

app.use(cors());
app.use(bodyParser.json());

const filePath = './productList.json';

// Helper function to read current product list
const readProducts = () => {
    if (!fs.existsSync(filePath)) {
        return [];
    }
    const data = fs.readFileSync(filePath);
    return JSON.parse(data);
};

// Helper function to write updated product list
const writeProducts = (products) => {
    fs.writeFileSync(filePath, JSON.stringify(products, null, 2));
};

// GET route to fetch all products
app.get('/api/products', (req, res) => {
    const products = readProducts();
    res.status(200).json(products);
});

// POST route to add a new product
app.post('/api/addProduct', (req, res) => {
    const newProduct = req.body;

    // Read current product list
    const products = readProducts();

    // Add the new product to the list
    products.push(newProduct);

    // Write the updated product list to the file
    writeProducts(products);

    res.status(201).json({ message: 'Product added successfully' });
});

// PUT route to edit a product by barcode
app.put('/api/editProduct/:barcode', (req, res) => {
    const { barcode } = req.params;
    const updatedProduct = req.body;

    // Read current product list
    let products = readProducts();

    // Find the index of the product to be updated
    const productIndex = products.findIndex((product) => product.barcode === barcode);

    if (productIndex !== -1) {
        // Update the product details
        products[productIndex] = { ...products[productIndex], ...updatedProduct };

        // Write the updated product list to the file
        writeProducts(products);

        res.status(200).json({ message: 'Product updated successfully' });
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
});

// DELETE route to delete a product by barcode
app.delete('/api/deleteProduct/:barcode', (req, res) => {
    const { barcode } = req.params;

    // Read current product list
    let products = readProducts();

    // Filter out the product to be deleted
    const newProductList = products.filter((product) => product.barcode !== barcode);

    if (newProductList.length !== products.length) {
        // Write the updated product list to the file
        writeProducts(newProductList);
        res.status(200).json({ message: 'Product deleted successfully' });
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
});

// POST route to handle payment and reduce stock
app.post('/api/pay', (req, res) => {
    const { barcode, quantity } = req.body;

    // Read current product list
    let products = readProducts();

    // Find the index of the product to be updated
    const productIndex = products.findIndex((product) => product.barcode === barcode);

    if (productIndex !== -1) {
        const product = products[productIndex];
        if (product.stock >= quantity) {
            // Reduce stock
            product.stock -= quantity;

            // Write the updated product list to the file
            writeProducts(products);
            res.status(200).json({ message: 'Payment successful', product });
        } else {
            res.status(400).json({ message: 'Not enough stock available' });
        }
    } else {
        res.status(404).json({ message: 'Product not found' });
    }
});


// Start the server
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

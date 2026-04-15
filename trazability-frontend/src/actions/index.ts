export interface ProductSingle {
    "productId": number,
    "name": string,
    "price": number,
    "description": string,
    "quantity": number,
    "sku": number,
    "purchaseDate": number,
    "isIot": boolean,
    "wallet": string,
    "adminWallet": string
}

export interface Product {
    "productId": number,
    "name": string,
    "price": number,
    "description": string,
    "quantity": number,
    "sku": number,
    "purchaseDate": number,
    "isIot": boolean,
    "wallet": string,
}

export interface MultiProduct {
    adminWallet: string,
    products: Product[]
}
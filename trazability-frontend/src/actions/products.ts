import { api } from './api';
import type {
  ProductPayload,
} from '../interfaces';
import { isAxiosError } from 'axios';
import type { MultiProduct, ProductSingle } from '.';

export interface RegisterProductsParams {
  adminWallet: string;
  products: Omit<ProductPayload, 'adminWallet'>[];
}

export interface RegisterProductsResult {
  count: number;
  message: string;
}

export const RegisterProductSingle = async ({ productId, name, price, description, adminWallet, wallet, isIot, purchaseDate, quantity, sku }: ProductSingle) => {
  try {
    const { data } = await api.post('/products',
      {
        productId, name,
        price, description,
        adminWallet, wallet, isIot,
        purchaseDate, quantity, sku
      }, {
      headers: {
        "Content-Type": "application/json"
      }
    });
    return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.message)
    }
  }
}

export const RegisterMultiProducts = async({ adminWallet, products } : MultiProduct) => {
  try {
    const { data } = await api.post('/products/bulk', 
      {
        adminWallet,
        products
      },
    {
      headers: {
        "Content-Type": "application/json"
      }
    }
  )
  return data;
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      throw new Error(error.response.data.message)
    }
  }
}

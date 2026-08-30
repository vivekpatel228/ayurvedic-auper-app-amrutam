import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ShopStackParamList } from './types';
import { ProductCatalogScreen } from '../../features/shop/screens/ProductCatalogScreen';
import { ProductDetailScreen } from '../../features/shop/screens/ProductDetailScreen';
import { CartScreen } from '../../features/shop/screens/CartScreen';
import { WishlistScreen } from '../../features/shop/screens/WishlistScreen';
import { CheckoutScreen } from '../../features/shop/screens/CheckoutScreen';
import { OrderSuccessScreen } from '../../features/shop/screens/OrderSuccessScreen';
import { OrdersScreen } from '../../features/profile/screens/OrdersScreen';

const Stack = createNativeStackNavigator<ShopStackParamList>();

export const ShopNavigator: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="ProductCatalog" component={ProductCatalogScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen as any} />
      <Stack.Screen name="Cart" component={CartScreen} />
      <Stack.Screen name="Wishlist" component={WishlistScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen as any} />
      <Stack.Screen name="OrderSuccess" component={OrderSuccessScreen as any} />
      <Stack.Screen name="Orders" component={OrdersScreen as any} />
    </Stack.Navigator>
  );
};

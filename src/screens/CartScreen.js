/* eslint-disable react-native/no-inline-styles */
import {
    StyleSheet,
    Text,
    View,
    FlatList,
    Image,
    TouchableOpacity,
    Alert,
    SafeAreaView,
    Platform
} from 'react-native';
import React, { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Icon from '@react-native-vector-icons/ionicons';
import { useFocusEffect } from '@react-navigation/native';

const BASE_URL = 'https://web-app-backend-fv5s.onrender.com';

const CartScreen = ({ navigation }) => {
    const [cartItems, setCartItems] = useState([]);

    const fetchCart = async () => {
        try {
            const user = await AsyncStorage.getItem('user');
            if (!user) return;
            const parsedUser = JSON.parse(user);

            const response = await axios.get(`${BASE_URL}/api/carts/${parsedUser.id}`);
            const cartData = response.data.data;
            setCartItems(cartData && Array.isArray(cartData.items) ? cartData.items : []);
        } catch (error) {
            console.log("Fetch Cart Error:", error);
            setCartItems([]);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchCart();
        }, [])
    );

    const updateQuantity = async (cartItemId, newQuantity) => {
        if (newQuantity <= 0) {
            Alert.alert('Xác nhận', 'Bạn muốn xoá sản phẩm này khỏi giỏ hàng?', [
                { text: 'Hủy', style: 'cancel' },
                { text: 'Xoá', onPress: () => handleRemove(cartItemId), style: 'destructive' }
            ]);
            return;
        }

        try {
            await axios.put(`${BASE_URL}/api/carts/update`, { cartItemId, quantity: newQuantity });
            fetchCart();
        } catch (error) {
            Alert.alert('Lỗi', 'Không thể cập nhật số lượng');
        }
    };

    const handleRemove = async cartItemId => {
        try {
            await axios.delete(`${BASE_URL}/api/carts/remove`, { data: { cartItemId } });
            fetchCart();
        } catch (error) {
            Alert.alert('Lỗi', 'Không thể xoá sản phẩm');
        }
    };

    const renderItem = ({ item }) => (
        <View style={styles.cartCard}>
            {item.product?.image ? (
                <Image
                    source={{ uri: `${item.product.image}` }}
                    style={styles.productImage}
                />
            ) : (
                <View style={[styles.productImage, { backgroundColor: '#EAE0D5', justifyContent: 'center', alignItems: 'center' }]}>
                    <Icon name="image-outline" size={30} color="#8D7B68" />
                </View>
            )}

            <View style={styles.infoContainer}>
                <View style={styles.headerRow}>
                    <Text style={styles.productName} numberOfLines={1}>{item.product?.product_name}</Text>
                    <TouchableOpacity onPress={() => handleRemove(item.id)}>
                        <Icon name="close-circle-outline" size={22} color="#C4A484" />
                    </TouchableOpacity>
                </View>

                <Text style={styles.productSize}>Size: {item.size?.name || 'M'}</Text>

                <View style={styles.priceRow}>
                    <Text style={styles.productPrice}>
                        {Number(item.price).toLocaleString('vi-VN')}đ
                    </Text>

                    <View style={styles.quantityControls}>
                        <TouchableOpacity
                            style={styles.qtyBtn}
                            onPress={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                            <Icon name="remove" size={16} color="#4B2E2B" />
                        </TouchableOpacity>

                        <Text style={styles.qtyText}>{item.quantity}</Text>

                        <TouchableOpacity
                            style={[styles.qtyBtn, { backgroundColor: '#4B2E2B' }]}
                            onPress={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                            <Icon name="add" size={16} color="#FFF" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </View>
    );

    const totalPrice = cartItems.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Giỏ hàng của bạn</Text>
                <Text style={styles.headerSubtitle}>{cartItems.length} món trong danh sách</Text>
            </View>

            <FlatList
                data={cartItems}
                keyExtractor={item => item.id.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Icon name="cart-outline" size={80} color="#DDD" />
                        <Text style={styles.emptyText}>Giỏ hàng đang trống</Text>
                        <TouchableOpacity
                            style={styles.shopNowBtn}
                            onPress={() => navigation.navigate('Home')}
                        >
                            <Text style={styles.shopNowText}>Mua sắm ngay</Text>
                        </TouchableOpacity>
                    </View>
                }
            />

            {cartItems.length > 0 && (
                <View style={styles.footer}>
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Tổng cộng</Text>
                        <Text style={styles.totalValue}>{totalPrice.toLocaleString('vi-VN')}đ</Text>
                    </View>
                    <TouchableOpacity
                        style={styles.checkoutBtn}
                        activeOpacity={0.8}
                        onPress={() => navigation.navigate('Checkout', { cartItems, totalPrice })}
                    >
                        <Text style={styles.checkoutText}>Tiến hành thanh toán</Text>
                        <Icon name="arrow-forward" size={20} color="#FFF" />
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
};

export default CartScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9F5F0' },
    header: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 15,
    },
    headerTitle: { fontSize: 24, fontWeight: '800', color: '#4B2E2B' },
    headerSubtitle: { fontSize: 14, color: '#8D7B68', marginTop: 4 },
    listContent: { paddingHorizontal: 20, paddingBottom: 120 },
    cartCard: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 12,
        marginBottom: 15,
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowOffset: { width: 0, height: 2 },
    },
    productImage: { width: 90, height: 90, borderRadius: 15, backgroundColor: '#F0EAD6' },
    infoContainer: { flex: 1, marginLeft: 15 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    productName: { fontSize: 16, fontWeight: '700', color: '#4B2E2B', flex: 1, marginRight: 5 },
    productSize: { fontSize: 13, color: '#8D7B68', marginVertical: 4 },
    priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 },
    productPrice: { fontSize: 17, fontWeight: '800', color: '#4B2E2B' },
    quantityControls: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        padding: 4,
    },
    qtyBtn: {
        width: 28,
        height: 28,
        borderRadius: 8,
        backgroundColor: '#EAE0D5',
        justifyContent: 'center',
        alignItems: 'center',
    },
    qtyText: { marginHorizontal: 12, fontSize: 15, fontWeight: '700', color: '#4B2E2B' },
    footer: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: '#FFF',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 25,
        paddingBottom: Platform.OS === 'ios' ? 40 : 25,
        elevation: 20,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    totalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    totalLabel: { fontSize: 16, color: '#8D7B68', fontWeight: '500' },
    totalValue: { fontSize: 22, fontWeight: '800', color: '#4B2E2B' },
    checkoutBtn: {
        backgroundColor: '#4B2E2B',
        flexDirection: 'row',
        height: 60,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
    },
    checkoutText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    emptyContainer: { alignItems: 'center', marginTop: 100 },
    emptyText: { fontSize: 18, color: '#C4A484', marginTop: 15, fontWeight: '500' },
    shopNowBtn: { marginTop: 20, paddingHorizontal: 30, paddingVertical: 12, backgroundColor: '#EAE0D5', borderRadius: 12 },
    shopNowText: { color: '#4B2E2B', fontWeight: '700' },
});
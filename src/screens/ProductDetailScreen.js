import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, SafeAreaView, ToastAndroid, Platform, Alert, StatusBar
} from 'react-native';
import Icon from '@react-native-vector-icons/ionicons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://web-app-backend-fv5s.onrender.com';

const ProductDetailScreen = ({ route, navigation }) => {
    const { product } = route.params;
    const [selectedSize, setSelectedSize] = useState(null);
    const [price, setPrice] = useState(null);

    useEffect(() => {
        if (product?.sizes?.length > 0) {
            setSelectedSize(product.sizes[0]);
            setPrice(product.sizes[0].price);
        }
    }, [product]);

    const handleSizePress = (size) => {
        setSelectedSize(size);
        setPrice(size.price);
    };

    const handleAddToCart = async () => {
        try {
            const userData = await AsyncStorage.getItem('user');
            if (!userData) {
                Alert.alert('Yêu cầu', 'Bạn cần đăng nhập để mua hàng');
                return;
            }
            const parsedUser = JSON.parse(userData);

            if (!selectedSize) {
                Alert.alert('Thông báo', 'Bạn chưa chọn size');
                return;
            }

            await axios.post(`${API_URL}/api/carts/add`, {
                userId: parsedUser.id,
                productId: product.product_id,
                sizeId: selectedSize.size_id,
                sizeName: selectedSize.size_name,
                quantity: 1,
                price: selectedSize.price,
            });

            if (Platform.OS === 'android') {
                ToastAndroid.show('Đã thêm vào giỏ hàng!', ToastAndroid.SHORT);
            } else {
                Alert.alert('Thành công', 'Sản phẩm đã được thêm vào giỏ hàng!');
            }
        } catch (error) {
            Alert.alert('Lỗi', 'Không thể thêm vào giỏ hàng');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent />

            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Image Header */}
                <View style={styles.imageWrapper}>
                    {product.image ? (
                        <Image
                            source={{ uri: `${product.image}` }}
                            style={styles.productImage}
                        />
                    ) : (
                        /* Placeholder khi không có ảnh */
                        <View style={styles.imagePlaceholder}>
                            <Icon name="cafe-outline" size={80} color="#C4A484" />
                            <Text style={styles.placeholderText}>No Image Available</Text>
                        </View>
                    )}

                    <TouchableOpacity
                        style={styles.backButtonCircle}
                        onPress={() => navigation.goBack()}
                    >
                        <Icon name="chevron-back" size={24} color="#4B2E2B" />
                    </TouchableOpacity>
                </View>

                {/* Content Container */}
                <View style={styles.contentCard}>
                    <View style={styles.headerRow}>
                        <Text style={styles.productName}>{product.product_name}</Text>
                        <View style={styles.ratingBadge}>
                            <Icon name="star" size={14} color="#FFD700" />
                            <Text style={styles.ratingText}>4.8</Text>
                        </View>
                    </View>

                    {product.description && (
                        <View style={styles.section}>
                            <Text style={styles.label}>Mô tả</Text>
                            <Text style={styles.description}>{product.description}</Text>
                        </View>
                    )}

                    <View style={styles.section}>
                        <Text style={styles.label}>Chọn Size</Text>
                        <View style={styles.sizeContainer}>
                            {product.sizes?.map((item) => (
                                <TouchableOpacity
                                    key={item.size_id}
                                    style={[
                                        styles.sizeChip,
                                        selectedSize?.size_id === item.size_id && styles.sizeChipSelected
                                    ]}
                                    onPress={() => handleSizePress(item)}
                                >
                                    <Text style={[
                                        styles.sizeChipText,
                                        selectedSize?.size_id === item.size_id && styles.sizeChipTextSelected
                                    ]}>
                                        {item.size_name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>
            </ScrollView>

            {/* Bottom Purchase Bar */}
            <View style={styles.bottomBar}>
                <View style={styles.priceContainer}>
                    <Text style={styles.priceLabel}>Tổng giá</Text>
                    <Text style={styles.priceValue}>
                        {price ? parseInt(price, 10).toLocaleString() : '0'}đ
                    </Text>
                </View>

                <TouchableOpacity style={styles.addToCartBtn} onPress={handleAddToCart}>
                    <Icon name="bag-handle" size={20} color="#FFF" />
                    <Text style={styles.addToCartText}>Thêm giỏ hàng</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

export default ProductDetailScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9F5F0' },
    imageWrapper: { width: '100%', height: 380, position: 'relative' },
    productImage: { width: '100%', height: '100%', resizeMode: 'cover' },
    backButtonCircle: {
        position: 'absolute',
        top: 50,
        left: 20,
        width: 45,
        height: 45,
        borderRadius: 22.5,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
    },
    contentCard: {
        flex: 1,
        backgroundColor: '#FFF',
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        marginTop: -40,
        paddingHorizontal: 25,
        paddingTop: 35,
        paddingBottom: 120,
    },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    productName: { fontSize: 26, fontWeight: '800', color: '#4B2E2B', flex: 1 },
    ratingBadge: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#FDFCFB',
        paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12, borderWidth: 1, borderColor: '#F1F1F1'
    },
    ratingText: { marginLeft: 5, fontWeight: '700', color: '#4B2E2B' },
    section: { marginBottom: 25 },
    label: { fontSize: 18, fontWeight: '700', color: '#4B2E2B', marginBottom: 12 },
    description: { fontSize: 15, color: '#8D7B68', lineHeight: 24 },
    sizeContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    sizeChip: {
        paddingVertical: 12,
        paddingHorizontal: 25,
        borderRadius: 15,
        borderWidth: 1.5,
        borderColor: '#EEE',
        backgroundColor: '#FFF',
    },
    sizeChipSelected: { backgroundColor: '#4B2E2B', borderColor: '#4B2E2B' },
    sizeChipText: { fontSize: 15, fontWeight: '600', color: '#8D7B68' },
    sizeChipTextSelected: { color: '#FFF' },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: '#FFF',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 25,
        paddingVertical: 20,
        paddingBottom: Platform.OS === 'ios' ? 35 : 20,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        elevation: 20,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    priceContainer: { flex: 1 },
    priceLabel: { fontSize: 13, color: '#8D7B68', marginBottom: 4 },
    priceValue: { fontSize: 22, fontWeight: '800', color: '#4B2E2B' },
    addToCartBtn: {
        backgroundColor: '#4B2E2B',
        flexDirection: 'row',
        paddingVertical: 16,
        paddingHorizontal: 25,
        borderRadius: 20,
        alignItems: 'center',
        gap: 10,
        elevation: 5,
    },
    addToCartText: { color: '#FFF', fontSize: 16, fontWeight: 'bold' },
    imagePlaceholder: {
        width: '100%',
        height: '100%',
        backgroundColor: '#EAE0D5', // Màu nâu kem nhạt
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        marginTop: 10,
        color: '#8D7B68',
        fontSize: 14,
        fontWeight: '600',
        fontStyle: 'italic',
    },
});
/* eslint-disable react-native/no-inline-styles */
import { StyleSheet, Text, View, TouchableOpacity, Image, FlatList, TextInput, Alert, Platform, ToastAndroid, Dimensions, StatusBar } from 'react-native'
import React, { useState, useEffect, useRef } from 'react'
import { getGreeting } from '../utils/greeting'
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from '@react-native-vector-icons/ionicons';
import axios from 'axios';

const { width } = Dimensions.get('window');
const BASE_URL = 'https://web-app-backend-fv5s.onrender.com';

const HomeScreen = ({ navigation }) => {
    const [user, setUser] = useState(null);
    const [categories, setCategories] = useState([]);
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [selectedCategoryId, setSelectedCategoryId] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const isMounted = useRef(true);
    useEffect(() => {
        isMounted.current = true;
        fetchUser();
        fetchCategory();
        fetchProduct();
        return () => { isMounted.current = false; }
    }, []);

    const showMessage = (msg) => {
        if (!isMounted.current) return;
        if (Platform.OS === 'android') {
            ToastAndroid.show(msg, ToastAndroid.SHORT);
        } else {
            Alert.alert(msg);
        }
    }

    const fetchUser = async () => {
        try {
            const storedUser = await AsyncStorage.getItem('user');
            if (storedUser) setUser(JSON.parse(storedUser));
        } catch (error) { console.log(error); }
    };

    const fetchCategory = async () => {
        try {
            const response = await axios.get(`${BASE_URL}/api/categories`);
            setCategories([{ id: null, name: 'Tất cả' }, ...response.data.data]);
        } catch (error) { console.log(error); }
    };

    const fetchProduct = async () => {
        try {
            const response = await axios.get(`${BASE_URL}/api/products/with-sizes`);
            const rawData = response.data.data;
            const grouped = {};
            rawData.forEach(item => {
                const pid = item.product_id;
                if (!grouped[pid]) {
                    grouped[pid] = { ...item, sizes: [] };
                }
                if (item.size_id) {
                    grouped[pid].sizes.push({
                        size_id: item.size_id,
                        size_name: item.size_name,
                        price: item.final_price,
                        base_price: item.base_price // Lưu giá gốc để hiển thị gạch ngang
                    });
                }
            });
            const validProducts = Object.values(grouped);
            setProducts(validProducts);
            setFilteredProducts(validProducts);
        } catch (error) { console.log(error); }
    }

    const handleSearch = (text) => {
        setSearchQuery(text);
        const filtered = products.filter(p =>
            p.product_name?.toLowerCase().includes(text.toLowerCase()) &&
            (selectedCategoryId === null || p.category_id === selectedCategoryId)
        );
        setFilteredProducts(filtered);
    };

    const handleCategoryPress = (id) => {
        setSelectedCategoryId(id);
        const filtered = id === null ? products : products.filter(p => p.category_id === id);
        setFilteredProducts(filtered);
    };

    const renderCategory = ({ item }) => (
        <TouchableOpacity
            activeOpacity={0.7}
            style={[
                styles.catBtn,
                selectedCategoryId === item.id && styles.catBtnActive
            ]}
            onPress={() => handleCategoryPress(item.id)}
        >
            <Text style={[styles.catText, selectedCategoryId === item.id && styles.catTextActive]}>
                {item.name}
            </Text>
        </TouchableOpacity>
    );

    const renderProduct = ({ item }) => {
        const firstSize = item.sizes?.[0];
        const discount = parseFloat(item.discount_percentage);
        const hasDiscount = discount > 0;

        return (
            <TouchableOpacity
                activeOpacity={0.9}
                style={styles.pCard}
                onPress={() => navigation.navigate('ProductDetail', { product: item })}
            >
                <View style={styles.imgContainer}>
                    {item.image ? (
                        <Image source={{ uri: item.image }} style={styles.pImg} />
                    ) : (
                        <View style={[styles.pImg, styles.pNoImg]}><Icon name="cafe-outline" size={40} color="#ccc" /></View>
                    )}

                    {/* TAG GIẢM GIÁ */}
                    {hasDiscount && (
                        <View style={styles.discountTag}>
                            <Text style={styles.discountText}>-{Number(discount).toLocaleString('vi-VN')}%</Text>
                        </View>
                    )}
                </View>

                <View style={styles.pContent}>
                    <Text style={styles.pName} numberOfLines={1}>{item.product_name}</Text>
                    <Text style={styles.pSub} numberOfLines={1}>{item.category_name || 'Đồ uống'}</Text>

                    <View style={styles.pFooter}>
                        <View style={styles.priceSection}>
                            {firstSize ? (
                                <View>
                                    <View style={styles.priceHeaderRow}>
                                        <View style={styles.sizeBadge}>
                                            <Text style={styles.sizeBadgeText}>{firstSize.size_name}</Text>
                                        </View>
                                        {hasDiscount && (
                                            <Text style={styles.oldPrice}>
                                                {Number(firstSize.base_price).toLocaleString('vi-VN')}đ
                                            </Text>
                                        )}
                                    </View>
                                    
                                    <Text style={[styles.pPrice, hasDiscount && styles.salePrice]}>
                                        {Number(firstSize.price).toLocaleString('vi-VN')}
                                        <Text style={styles.currencySymbol}>đ</Text>
                                    </Text>
                                </View>
                            ) : (
                                <Text style={styles.outOfStock}>Hết hàng</Text>
                            )}
                        </View>

                        <TouchableOpacity
                            style={styles.addBtn}
                            onPress={() => showMessage('Đã thêm sản phẩm vào giỏ hàng')}
                        >
                            <Icon name="add" size={20} color="#fff" />
                        </TouchableOpacity>
                    </View>
                </View>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.topSection}>
                <View>
                    <Text style={styles.greetText}>{getGreeting()},</Text>
                    <Text style={styles.userName}>{user ? `${user.lastname} ${user.firstname}` : 'Khách hàng'}</Text>
                </View>
                <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
                    {user?.image ? (
                        <Image source={{ uri: `${user.image}` }} style={styles.userAvatar} />
                    ) : (
                        <View style={styles.userAvatarPlaceholder}>
                            <Icon name='person' size={30} color='#6d4c41' />
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            <View style={styles.searchBox}>
                <View style={styles.searchInner}>
                    <Icon name='search' size={20} color='#999' />
                    <TextInput
                        placeholder='Bạn muốn uống gì hôm nay?'
                        value={searchQuery}
                        onChangeText={handleSearch}
                        style={styles.searchInput}
                    />
                </View>
            </View>

            <View style={styles.mainBody}>
                <View style={{ marginBottom: 15 }}>
                    <FlatList
                        data={categories}
                        renderItem={renderCategory}
                        keyExtractor={(item) => String(item.id)}
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.catList}
                    />
                </View>

                {filteredProducts.length > 0 ? (
                    <FlatList
                        data={filteredProducts}
                        keyExtractor={(item) => String(item.product_id)}
                        renderItem={renderProduct}
                        numColumns={2}
                        showsVerticalScrollIndicator={false}
                        columnWrapperStyle={styles.pRow}
                        contentContainerStyle={styles.pList}
                    />
                ) : (
                    <View style={styles.emptyView}>
                        <Icon name="cafe-outline" size={80} color="#EEE" />
                        <Text style={styles.emptyText}>Rất tiếc, chưa tìm thấy món này!</Text>
                    </View>
                )}
            </View>
        </View>
    )
}

export default HomeScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FDFCFB' },
    topSection: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60,
        paddingBottom: 40,
        backgroundColor: '#F5ECE5',
    },
    greetText: { fontSize: 13, color: '#8D7B68' },
    userName: { fontSize: 20, fontWeight: '700', color: '#402E32' },
    userAvatar: { width: 50, height: 50, borderRadius: 25, borderWidth: 1.5, borderColor: '#fff' },
    userAvatarPlaceholder: { width: 50, height: 50, borderRadius: 25, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },

    searchBox: { paddingHorizontal: 20, marginTop: -25 },
    searchInner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingHorizontal: 15,
        borderRadius: 15,
        height: 50,
        elevation: 8,
        shadowColor: '#8D7B68',
        shadowOpacity: 0.15,
        shadowRadius: 10,
    },
    searchInput: { flex: 1, marginLeft: 10, fontSize: 15, color: '#402E32' },

    mainBody: { flex: 1, marginTop: 15 },
    catList: { paddingLeft: 20, paddingVertical: 5 },
    catBtn: {
        paddingHorizontal: 18,
        paddingVertical: 9,
        borderRadius: 25,
        backgroundColor: '#fff',
        marginRight: 10,
        borderWidth: 1,
        borderColor: '#F0E5D8',
    },
    catBtnActive: { backgroundColor: '#6D4C41', borderColor: '#6D4C41' },
    catText: { fontSize: 13, color: '#8D7B68', fontWeight: '600' },
    catTextActive: { color: '#fff' },

    pList: { paddingHorizontal: 12, paddingBottom: 20 },
    pRow: { justifyContent: 'space-between' },
    pCard: {
        backgroundColor: '#fff',
        width: (width - 36) / 2,
        borderRadius: 18,
        marginBottom: 15,
        elevation: 4,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        overflow: 'hidden'
    },
    imgContainer: { width: '100%', height: 145 },
    pImg: { width: '100%', height: '100%', resizeMode: 'cover' },
    pNoImg: { backgroundColor: '#F5F5F5', justifyContent: 'center', alignItems: 'center' },

    // DISCOUNT TAG
    discountTag: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: '#E74C3C',
        paddingHorizontal: 7,
        paddingVertical: 3,
        borderRadius: 8,
    },
    discountText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },

    pContent: { padding: 12 },
    pName: { fontSize: 15, fontWeight: '700', color: '#402E32' },
    pSub: { fontSize: 11, color: '#A0A0A0', marginTop: 2 },

    pFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 10 },
    priceSection: { flex: 1 },
    priceHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 2 },
    
    sizeBadge: {
        backgroundColor: '#F5ECE5',
        paddingHorizontal: 5,
        borderRadius: 4,
        borderWidth: 0.5,
        borderColor: '#D7CCC8'
    },
    sizeBadgeText: { fontSize: 9, color: '#6D4C41', fontWeight: 'bold' },

    oldPrice: {
        fontSize: 10,
        color: '#999',
        textDecorationLine: 'line-through',
        marginLeft: 6
    },
    pPrice: { fontSize: 16, fontWeight: '800', color: '#6D4C41' },
    salePrice: { color: '#E74C3C' }, // Màu đỏ nếu đang giảm giá
    currencySymbol: { fontSize: 11 },
    outOfStock: { fontSize: 12, color: '#999', fontStyle: 'italic' },

    addBtn: {
        backgroundColor: '#6D4C41',
        width: 32,
        height: 32,
        borderRadius: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },

    emptyView: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 40 },
    emptyText: { color: '#CCC', marginTop: 10, fontSize: 15 }
})
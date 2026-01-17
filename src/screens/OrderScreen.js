/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TouchableOpacity, SafeAreaView, RefreshControl } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from '@react-native-vector-icons/ionicons';

const API_URL = 'https://web-app-backend-fv5s.onrender.com';

const OrderScreen = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [refreshing, setRefreshing] = useState(false);

    const fetchOrders = async () => {
        try {
            const storedUser = await AsyncStorage.getItem('user');
            if (!storedUser) return;

            const user = JSON.parse(storedUser);
            const res = await axios.get(`${API_URL}/api/orders/user/${user.id}/details`);
            setOrders(res.data.data);
        } catch (error) {
            console.error('Fetch Orders Error:', error);
        }
    };

    useEffect(() => {
        setLoading(true);
        fetchOrders().finally(() => setLoading(false));
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchOrders().finally(() => setRefreshing(false));
    }, []);

    // Hàm trả về màu sắc cho trạng thái đơn hàng
    const getStatusStyle = (status) => {
        switch (status?.toLowerCase()) {
            case 'completed': return { bg: '#E8F5E9', text: '#2E7D32', label: 'Hoàn thành' };
            case 'pending': return { bg: '#FFF3E0', text: '#EF6C00', label: 'Chờ duyệt' };
            case 'shipping': return { bg: '#E3F2FD', text: '#1565C0', label: 'Đang giao' };
            case 'cancelled': return { bg: '#FFEBEE', text: '#C62828', label: 'Đã hủy' };
            default: return { bg: '#F5F5F5', text: '#616161', label: status };
        }
    };

    const renderOrderItem = ({ item }) => {
        const status = getStatusStyle(item.status);
        
        return (
            <View style={styles.orderCard}>
                <View style={styles.cardHeader}>
                    <View>
                        <Text style={styles.orderId}>Đơn hàng #{item.id}</Text>
                        <Text style={styles.orderDate}>
                            {new Date(item.createdAt).toLocaleDateString('vi-VN')} • {new Date(item.createdAt).toLocaleTimeString('vi-VN', {hour: '2-digit', minute:'2-digit'})}
                        </Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                        <Text style={[styles.statusText, { color: status.text }]}>{status.label}</Text>
                    </View>
                </View>

                <View style={styles.divider} />

                {item.items && item.items.map((orderItem, index) => (
                    <View key={index} style={styles.productRow}>
                        <View style={styles.productIcon}>
                            <Icon name="cafe-outline" size={20} color="#8D7B68" />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={styles.productName} numberOfLines={1}>
                                {orderItem.product?.product_name || orderItem.product?.name}
                            </Text>
                            <Text style={styles.productSubText}>
                                Size: {orderItem.size?.name || 'N/A'} | SL: {orderItem.quantity}
                            </Text>
                        </View>
                        <Text style={styles.itemPrice}>
                            {(Number(orderItem.price) * orderItem.quantity).toLocaleString()}đ
                        </Text>
                    </View>
                ))}

                <View style={styles.divider} />

                <View style={styles.cardFooter}>
                    <View style={styles.addressRow}>
                        <Icon name="location-outline" size={14} color="#8D7B68" />
                        <Text style={styles.addressText} numberOfLines={1}>{item.shipping_address}</Text>
                    </View>
                    <View style={styles.totalContainer}>
                        <Text style={styles.totalLabel}>Tổng thanh toán</Text>
                        <Text style={styles.totalAmount}>{Number(item.total_price).toLocaleString()}đ</Text>
                    </View>
                </View>
            </View>
        );
    };

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#4B2E2B" />
                <Text style={styles.loadingText}>Đang lấy đơn hàng...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.headerTitleContainer}>
                <Text style={styles.mainTitle}>Lịch sử mua hàng</Text>
                <TouchableOpacity onPress={onRefresh}>
                    <Icon name="refresh-outline" size={24} color="#4B2E2B" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={orders}
                renderItem={renderOrderItem}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#4B2E2B']} />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Icon name="receipt-outline" size={80} color="#EAE0D5" />
                        <Text style={styles.emptyText}>Bạn chưa có đơn hàng nào.</Text>
                        <Text style={styles.emptySubText}>Những tách cà phê tuyệt vời đang chờ bạn!</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9F5F0' },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#F9F5F0' },
    headerTitleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        marginTop: 10
    },
    mainTitle: { fontSize: 24, fontWeight: '800', color: '#4B2E2B' },
    listContent: { paddingHorizontal: 20, paddingBottom: 30 },
    orderCard: {
        backgroundColor: '#FFF',
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        elevation: 4,
        shadowColor: '#4B2E2B',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
    },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    orderId: { fontSize: 16, fontWeight: '700', color: '#4B2E2B' },
    orderDate: { fontSize: 12, color: '#8D7B68', marginTop: 2 },
    statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
    statusText: { fontSize: 11, fontWeight: '700' },
    divider: { height: 1, backgroundColor: '#F1F1F1', marginVertical: 12 },
    productRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    productIcon: { 
        width: 36, height: 36, borderRadius: 10, backgroundColor: '#F9F5F0', 
        justifyContent: 'center', alignItems: 'center', marginRight: 12 
    },
    productName: { fontSize: 14, fontWeight: '600', color: '#333' },
    productSubText: { fontSize: 12, color: '#8D7B68', marginTop: 2 },
    itemPrice: { fontSize: 14, fontWeight: '600', color: '#4B2E2B' },
    cardFooter: { marginTop: 4 },
    addressRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    addressText: { fontSize: 12, color: '#8D7B68', marginLeft: 4, flex: 1 },
    totalContainer: { 
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: '#FDFCFB', padding: 10, borderRadius: 12
    },
    totalLabel: { fontSize: 13, color: '#4B2E2B', fontWeight: '500' },
    totalAmount: { fontSize: 18, fontWeight: '800', color: '#D2691E' },
    emptyContainer: { alignItems: 'center', marginTop: 100 },
    emptyText: { fontSize: 18, color: '#4B2E2B', fontWeight: '700', marginTop: 20 },
    emptySubText: { fontSize: 14, color: '#8D7B68', marginTop: 8 },
    loadingText: { marginTop: 10, color: '#4B2E2B', fontWeight: '500' }
});

export default OrderScreen;
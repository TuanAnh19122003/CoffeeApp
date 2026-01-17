import React, { useState, useRef } from 'react';
import { View, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// THAY ĐỔI: Sử dụng link Render thay cho localhost
const API_URL = 'https://web-app-backend-fv5s.onrender.com';

const PayPalScreen = ({ route, navigation }) => {
    const { approveUrl, orderId } = route.params;
    const [loading, setLoading] = useState(true);
    const webviewRef = useRef(null);

    const handleNavigationStateChange = async (navState) => {
        const { url } = navState;

        // PayPal return URL khi thanh toán thành công
        if (url.includes('paypal-success')) {
            try {
                setLoading(true);

                // 1. Cập nhật trạng thái đơn hàng sang 'paid'
                await axios.put(`${API_URL}/api/orders/status`, {
                    orderId,
                    status: 'paid'
                });

                // 2. Xóa giỏ hàng của user sau khi thanh toán thành công
                const storedUser = await AsyncStorage.getItem('user');
                if (storedUser) {
                    const user = JSON.parse(storedUser);
                    await axios.delete(`${API_URL}/api/carts/clear/${user.id}`);
                }

                Alert.alert('Thành công', 'Thanh toán thành công!');
                // Chuyển về màn hình chính hoặc Order History
                navigation.navigate('Main');

            } catch (err) {
                console.error('Lỗi sau thanh toán:', err);
                Alert.alert('Lưu ý', 'Thanh toán đã khớp nhưng hệ thống cập nhật đơn hàng chậm. Vui lòng kiểm tra lại lịch sử đơn hàng!');
                navigation.navigate('Main');
            } finally {
                setLoading(false);
            }
        }

        // PayPal return URL khi người dùng bấm hủy trên giao diện PayPal
        if (url.includes('payment-fail')) {
            Alert.alert('Thông báo', 'Bạn đã hủy thanh toán PayPal!');
            navigation.goBack();
        }
    };

    return (
        <View style={styles.container}>
            <WebView
                ref={webviewRef}
                source={{ uri: approveUrl }}
                onLoadEnd={() => setLoading(false)}
                onNavigationStateChange={handleNavigationStateChange}
                startInLoadingState
                renderLoading={() => (
                    <View style={styles.loadingWrapper}>
                        <ActivityIndicator size="large" color="#1890ff" />
                    </View>
                )}
            />
            {loading && (
                <ActivityIndicator
                    size="large"
                    color="#1890ff"
                    style={styles.loadingIndicator}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    loadingWrapper: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingIndicator: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        marginLeft: -15,
        marginTop: -15,
        zIndex: 10,
    },
});

export default PayPalScreen;
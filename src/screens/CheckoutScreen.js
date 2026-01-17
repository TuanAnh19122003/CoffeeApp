import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert,
    ActivityIndicator,
    KeyboardAvoidingView,
    Platform
} from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from '@react-native-vector-icons/ionicons';

const API_URL = 'https://web-app-backend-fv5s.onrender.com';

const CheckoutScreen = ({ route, navigation }) => {
    const { cartItems = [] } = route.params || {};

    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('cod');
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const [firstname, setFirstName] = useState('');
    const [lastname, setLastName] = useState('');
    const [user, setUser] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const storedUser = await AsyncStorage.getItem('user');
                if (storedUser) {
                    const parsedUser = JSON.parse(storedUser);
                    setUser(parsedUser);
                    setFirstName(parsedUser.firstname || '');
                    setLastName(parsedUser.lastname || '');
                    setPhone(parsedUser.phone || '');
                }
            } catch (error) {
                console.error('Lỗi đọc user từ AsyncStorage', error);
            }
        };
        fetchUser();
    }, []);

    const userId = user?.id;
    const totalPrice = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const handleConfirmOrder = async () => {
        if (!address.trim() || !phone.trim() || !firstname.trim()) {
            return Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ thông tin giao hàng');
        }
        if (!cartItems.length) {
            return Alert.alert('Thông báo', 'Giỏ hàng của bạn đang trống');
        }

        try {
            setLoading(true);

            const items = cartItems.map(item => ({
                productId: item.productId || item.product?.id,
                sizeId: item.sizeId || item.size?.id,
                quantity: item.quantity,
                price: item.price,
            }));

            const orderData = {
                userId,
                items,
                totalPrice,
                note: '',
                shipping_address: address.trim(),
                paymentMethod: paymentMethod.toLowerCase(),
            };

            const res = await axios.post(`${API_URL}/api/orders`, orderData);

            if (paymentMethod === 'paypal' && res.data.approveUrl) {
                navigation.navigate('PayPalScreen', {
                    approveUrl: res.data.approveUrl,
                    orderId: res.data.data.id
                });
                return;
            }

            // Nếu COD, xóa giỏ hàng
            await axios.delete(`${API_URL}/api/carts/clear/${userId}`);
            Alert.alert('Thành công', 'Đơn hàng của bạn đã được ghi nhận!');
            navigation.navigate('Main');
        } catch (error) {
            console.error('Lỗi khi đặt hàng:', error.response?.data || error.message);
            Alert.alert('Lỗi', 'Không thể hoàn tất đặt hàng. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.mainContainer}
        >
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <View style={styles.headerSection}>
                    <Text style={styles.title}>Thanh toán</Text>
                    <Text style={styles.subtitle}>Vui lòng kiểm tra lại thông tin trước khi xác nhận</Text>
                </View>

                {/* Thông tin người nhận */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Icon name="location-outline" size={20} color="#4B2E2B" />
                        <Text style={styles.sectionTitle}>Thông tin giao hàng</Text>
                    </View>
                    
                    <Text style={styles.label}>Họ và tên người nhận</Text>
                    <TextInput
                        style={styles.input}
                        value={`${lastname} ${firstname}`.trim()}
                        onChangeText={text => {
                            const parts = text.trim().split(' ');
                            if(parts.length > 1) {
                                setLastName(parts[0]);
                                setFirstName(parts.slice(1).join(' '));
                            } else {
                                setFirstName(text);
                            }
                        }}
                        placeholder="Nhập tên người nhận"
                    />

                    <Text style={styles.label}>Số điện thoại</Text>
                    <TextInput
                        style={styles.input}
                        value={phone}
                        onChangeText={setPhone}
                        keyboardType="phone-pad"
                        placeholder="Nhập số điện thoại liên lạc"
                    />

                    <Text style={styles.label}>Địa chỉ giao hàng chi tiết</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        value={address}
                        onChangeText={setAddress}
                        placeholder="Số nhà, tên đường, phường/xã..."
                        multiline
                        numberOfLines={3}
                    />
                </View>

                {/* Phương thức thanh toán */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Icon name="card-outline" size={20} color="#4B2E2B" />
                        <Text style={styles.sectionTitle}>Phương thức thanh toán</Text>
                    </View>
                    
                    <TouchableOpacity
                        onPress={() => setPaymentMethod('cod')}
                        style={[styles.paymentOption, paymentMethod === 'cod' && styles.paymentSelected]}
                    >
                        <Icon 
                            name={paymentMethod === 'cod' ? "radio-button-on" : "radio-button-off"} 
                            size={20} 
                            color={paymentMethod === 'cod' ? "#6d4c41" : "#999"} 
                        />
                        <View style={styles.paymentTextContent}>
                            <Text style={styles.paymentLabel}>Tiền mặt (COD)</Text>
                            <Text style={styles.paymentSubLabel}>Thanh toán khi nhận hàng</Text>
                        </View>
                    </TouchableOpacity>

                    <TouchableOpacity
                        onPress={() => setPaymentMethod('paypal')}
                        style={[styles.paymentOption, paymentMethod === 'paypal' && styles.paymentSelected]}
                    >
                        <Icon 
                            name={paymentMethod === 'paypal' ? "radio-button-on" : "radio-button-off"} 
                            size={20} 
                            color={paymentMethod === 'paypal' ? "#6d4c41" : "#999"} 
                        />
                        <View style={styles.paymentTextContent}>
                            <Text style={styles.paymentLabel}>PayPal</Text>
                            <Text style={styles.paymentSubLabel}>Thanh toán nhanh qua ví điện tử</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                {/* Tổng tiền */}
                <View style={styles.summaryBox}>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryText}>Tổng tiền hàng:</Text>
                        <Text style={styles.summaryValue}>{totalPrice.toLocaleString()}đ</Text>
                    </View>
                    <View style={styles.summaryRow}>
                        <Text style={styles.summaryText}>Phí vận chuyển:</Text>
                        <Text style={styles.summaryValue}>0đ</Text>
                    </View>
                    <View style={[styles.summaryRow, styles.totalRow]}>
                        <Text style={styles.totalText}>Tổng thanh toán:</Text>
                        <Text style={styles.totalValue}>{totalPrice.toLocaleString()}đ</Text>
                    </View>
                </View>

                <TouchableOpacity
                    style={[styles.button, loading && styles.buttonDisabled]}
                    onPress={handleConfirmOrder}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Xác nhận đặt hàng</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    mainContainer: {
        flex: 1,
        backgroundColor: '#F9F5F0',
    },
    container: {
        padding: 20,
    },
    headerSection: {
        marginBottom: 25,
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: '#4B2E2B',
    },
    subtitle: {
        fontSize: 14,
        color: '#888',
        marginTop: 4,
    },
    section: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        paddingBottom: 10,
    },
    sectionTitle: {
        fontSize: 17,
        fontWeight: 'bold',
        marginLeft: 8,
        color: '#4B2E2B',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
        marginBottom: 6,
        marginTop: 10,
    },
    input: {
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        padding: 12,
        fontSize: 15,
        borderWidth: 1,
        borderColor: '#EEE',
        color: '#333',
    },
    textArea: {
        height: 80,
        textAlignVertical: 'top',
    },
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#EEE',
        marginBottom: 10,
    },
    paymentSelected: {
        borderColor: '#6d4c41',
        backgroundColor: '#FDF8F5',
    },
    paymentTextContent: {
        marginLeft: 12,
    },
    paymentLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: '#333',
    },
    paymentSubLabel: {
        fontSize: 12,
        color: '#888',
    },
    summaryBox: {
        marginTop: 10,
        marginBottom: 20,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    summaryText: {
        color: '#777',
        fontSize: 15,
    },
    summaryValue: {
        fontWeight: '500',
        color: '#333',
    },
    totalRow: {
        borderTopWidth: 1,
        borderTopColor: '#DDD',
        paddingTop: 12,
        marginTop: 10,
    },
    totalText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#4B2E2B',
    },
    totalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#d32f2f',
    },
    button: {
        backgroundColor: '#6d4c41',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginBottom: 30,
        elevation: 4,
    },
    buttonDisabled: {
        backgroundColor: '#A0A0A0',
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 17,
    },
});

export default CheckoutScreen;
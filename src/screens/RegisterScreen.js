/* eslint-disable react-native/no-inline-styles */
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native'
import React, { useState } from 'react'
import Icon from '@react-native-vector-icons/ionicons';
import axios from 'axios';

const API_URL = 'https://web-app-backend-fv5s.onrender.com';

const RegisterScreen = ({ navigation }) => {
    const [lastname, setLastName] = useState('');
    const [firstname, setFirstName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPass, setShowPass] = useState(false);
    const [showConfirmPass, setShowConfirmPass] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!lastname || !firstname || !email || !password) {
            return Alert.alert('Thông báo', 'Vui lòng điền đầy đủ thông tin');
        }

        if (password !== confirmPassword) {
            return Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
        }

        try {
            setLoading(true);
            const response = await axios.post(`${API_URL}/api/auth/register`, {
                lastname,
                firstname,
                email,
                password
            });
            console.log('Dữ liệu từ server:', response.data);
            Alert.alert('Thành công', 'Tài khoản của bạn đã sẵn sàng!');
            navigation.navigate('Login');
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Đăng ký không thành công';
            Alert.alert('Lỗi đăng ký', errorMsg);
        } finally {
            setLoading(false);
        }
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backBtn}
                        onPress={() => navigation.goBack()}
                    >
                        <Icon name="chevron-back" size={24} color="#4B2E2B" />
                    </TouchableOpacity>
                    <View style={styles.logoCircle}>
                        <Icon name="person-add" size={40} color="#4B2E2B" />
                    </View>
                    <Text style={styles.textWel}>Tạo tài khoản</Text>
                    <Text style={styles.textLogin}>Tham gia cộng đồng yêu cà phê ngay</Text>
                </View>

                <View style={styles.body}>
                    <View style={styles.form}>
                        {/* Hàng Họ và Tên */}
                        <View style={styles.rowNames}>
                            <View style={[styles.inputGroup, { flex: 1.2, marginRight: 10 }]}>
                                <Text style={styles.label}>Họ</Text>
                                <View style={styles.inputContainer}>
                                    <TextInput
                                        placeholder='Họ'
                                        style={styles.input}
                                        value={lastname}
                                        onChangeText={setLastName}
                                    />
                                </View>
                            </View>
                            <View style={[styles.inputGroup, { flex: 2 }]}>
                                <Text style={styles.label}>Tên</Text>
                                <View style={styles.inputContainer}>
                                    <TextInput
                                        placeholder='Tên của bạn'
                                        style={styles.input}
                                        value={firstname}
                                        onChangeText={setFirstName}
                                    />
                                </View>
                            </View>
                        </View>

                        <Text style={styles.label}>Email</Text>
                        <View style={styles.inputContainer}>
                            <Icon name='mail-outline' size={20} color="#8D7B68" style={styles.icon} />
                            <TextInput
                                placeholder='example@email.com'
                                style={styles.input}
                                value={email}
                                onChangeText={setEmail}
                                autoCapitalize="none"
                                keyboardType="email-address"
                            />
                        </View>

                        <Text style={styles.label}>Mật khẩu</Text>
                        <View style={styles.inputContainer}>
                            <Icon name='lock-closed-outline' size={20} color="#8D7B68" style={styles.icon} />
                            <TextInput
                                placeholder='Tối thiểu 6 ký tự'
                                style={styles.input}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPass}
                            />
                            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                                <Icon name={showPass ? 'eye-outline' : 'eye-off-outline'} size={20} color='#8D7B68' />
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.label}>Xác nhận mật khẩu</Text>
                        <View style={styles.inputContainer}>
                            <Icon name='shield-checkmark-outline' size={20} color="#8D7B68" style={styles.icon} />
                            <TextInput
                                placeholder='Nhập lại mật khẩu'
                                style={styles.input}
                                value={confirmPassword}
                                onChangeText={setConfirmPassword}
                                secureTextEntry={!showConfirmPass}
                            />
                            <TouchableOpacity onPress={() => setShowConfirmPass(!showConfirmPass)}>
                                <Icon name={showConfirmPass ? 'eye-outline' : 'eye-off-outline'} size={20} color='#8D7B68' />
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={[styles.buttonRegister, loading && { opacity: 0.7 }]}
                            onPress={handleRegister}
                            disabled={loading}
                        >
                            <Text style={styles.registerText}>
                                {loading ? 'Đang xử lý...' : 'Đăng Ký Ngay'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.signupContainer}>
                        <Text style={styles.signupText}>Đã có tài khoản?</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                            <Text style={styles.signupLink}> Đăng nhập</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

export default RegisterScreen

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9F5F0' },
    header: {
        height: 220,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: 20,
    },
    backBtn: {
        position: 'absolute',
        top: 50,
        left: 20,
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
    },
    logoCircle: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 15,
        elevation: 4,
    },
    textWel: { fontSize: 24, fontWeight: '800', color: '#4B2E2B' },
    textLogin: { fontSize: 14, color: '#8D7B68', marginTop: 5 },
    body: {
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        paddingHorizontal: 25,
        paddingTop: 30,
    },
    form: { flex: 1 },
    rowNames: { flexDirection: 'row', justifyContent: 'space-between' },
    label: { fontSize: 13, fontWeight: '700', color: '#4B2E2B', marginBottom: 8, marginLeft: 5 },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        borderRadius: 15,
        borderWidth: 1,
        borderColor: '#EEE',
        marginBottom: 18,
        height: 52,
        paddingHorizontal: 15,
    },
    input: { flex: 1, fontSize: 14, color: '#3B2F2F' },
    icon: { marginRight: 10 },
    buttonRegister: {
        backgroundColor: '#4B2E2B',
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        elevation: 4,
        shadowColor: '#4B2E2B',
        shadowOpacity: 0.2,
    },
    registerText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
    signupContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 25,
    },
    signupText: { fontSize: 14, color: '#666' },
    signupLink: { fontSize: 14, fontWeight: 'bold', color: '#4B2E2B' },
});
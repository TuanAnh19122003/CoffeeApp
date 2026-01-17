/* eslint-disable react-native/no-inline-styles */
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import React, { useEffect, useState } from 'react';
import Icon from '@react-native-vector-icons/ionicons';
import CheckBox from '@react-native-community/checkbox';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://web-app-backend-fv5s.onrender.com';

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showpass, setShowpass] = useState(false);
    const [remember, setRemember] = useState(false);

    const handleLogin = async () => {
        if (!email || !password) {
            return Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ email và mật khẩu');
        }

        try {
            const response = await axios.post(`${API_URL}/api/auth/login`, { email, password });
            const { user, token, message } = response.data;

            await AsyncStorage.setItem('user', JSON.stringify(user));
            await AsyncStorage.setItem('token', token);

            if (remember) {
                await AsyncStorage.setItem('email', email);
                await AsyncStorage.setItem('password', password);
            } else {
                await AsyncStorage.removeItem('email');
                await AsyncStorage.removeItem('password');
            }

            Alert.alert('Thành công', message || 'Chào mừng bạn quay trở lại!');
            navigation.navigate('Main');
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Không thể kết nối tới server';
            Alert.alert('Lỗi đăng nhập', errorMsg);
        }
    };

    useEffect(() => {
        const loadCredentials = async () => {
            const savedEmail = await AsyncStorage.getItem('email');
            const savedPassword = await AsyncStorage.getItem('password');
            if (savedEmail && savedPassword) {
                setEmail(savedEmail);
                setPassword(savedPassword);
                setRemember(true);
            }
        };
        loadCredentials();
    }, []);

    return (
        <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{flexGrow: 1}}>
                <View style={styles.header}>
                    <View style={styles.logoCircle}>
                        <Icon name="cafe" size={50} color="#4B2E2B" />
                    </View>
                    <Text style={styles.textWel}>Chào mừng quay lại!</Text>
                    <Text style={styles.textLogin}>Đăng nhập để thưởng thức cà phê ngon</Text>
                </View>

                <View style={styles.body}>
                    <View style={styles.form}>
                        <Text style={styles.label}>Email của bạn</Text>
                        <View style={styles.inputContainer}>
                            <Icon name='mail-outline' size={20} color="#8D7B68" style={styles.icon} />
                            <TextInput
                                placeholder='example@email.com'
                                placeholderTextColor="#A0A0A0"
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
                                placeholder='********'
                                placeholderTextColor="#A0A0A0"
                                style={styles.input}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showpass}
                            />
                            <TouchableOpacity
                                style={styles.iconEye}
                                onPress={() => setShowpass(!showpass)}
                            >
                                <Icon name={showpass ? 'eye-outline' : 'eye-off-outline'} size={20} color='#8D7B68' />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.authOption}>
                            <View style={styles.rememberContainer}>
                                <CheckBox
                                    value={remember}
                                    onValueChange={setRemember}
                                    tintColors={{ true: '#4B2E2B', false: '#999' }}
                                    style={{ transform: [{ scaleX: 0.8 }, { scaleY: 0.8 }] }}
                                />
                                <Text style={styles.textAuth}>Ghi nhớ tôi</Text>
                            </View>
                            <TouchableOpacity>
                                <Text style={[styles.textAuth, { color: '#8D7B68', fontWeight: 'bold' }]}>Quên mật khẩu?</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity activeOpacity={0.8} style={styles.buttonLogin} onPress={handleLogin}>
                            <Text style={styles.loginText}>Đăng Nhập</Text>
                        </TouchableOpacity>

                        <View style={styles.orLine}>
                            <View style={styles.line} />
                            <Text style={styles.orText}>Hoặc đăng nhập với</Text>
                            <View style={styles.line} />
                        </View>

                        <View style={styles.loginWith}>
                            <TouchableOpacity style={styles.socialBtn}>
                                <Icon name="logo-google" size={24} color="#DB4437" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.socialBtn}>
                                <Icon name="logo-facebook" size={24} color="#4267B2" />
                            </TouchableOpacity>
                            <TouchableOpacity style={styles.socialBtn}>
                                <Icon name="logo-apple" size={24} color="#000" />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.signupContainer}>
                        <Text style={styles.signupText}>Bạn mới biết đến chúng tôi?</Text>
                        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                            <Text style={styles.signupLink}> Đăng ký ngay</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

export default LoginScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9F5F0' },
    header: {
        height: 250,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        elevation: 5,
        shadowColor: '#4B2E2B',
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    textWel: { fontSize: 24, fontWeight: '800', color: '#4B2E2B' },
    textLogin: { fontSize: 14, color: '#8D7B68', marginTop: 5 },
    body: {
        flex: 1,
        backgroundColor: '#fff',
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        paddingHorizontal: 30,
        paddingTop: 40,
    },
    form: { flex: 1 },
    label: { fontSize: 14, fontWeight: '700', color: '#4B2E2B', marginBottom: 8, marginLeft: 5 },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#EEE',
        marginBottom: 20,
        height: 56,
        paddingHorizontal: 15,
    },
    input: { flex: 1, fontSize: 15, color: '#3B2F2F', fontWeight: '500' },
    icon: { marginRight: 10 },
    iconEye: { padding: 5 },
    authOption: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 30,
    },
    rememberContainer: { flexDirection: 'row', alignItems: 'center' },
    textAuth: { fontSize: 13, color: '#666' },
    buttonLogin: {
        backgroundColor: '#4B2E2B',
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#4B2E2B',
        shadowOpacity: 0.3,
        shadowOffset: { width: 0, height: 4 },
    },
    loginText: { fontSize: 16, fontWeight: 'bold', color: '#fff' },
    orLine: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 25,
    },
    line: { flex: 1, height: 1, backgroundColor: '#EEE' },
    orText: { marginHorizontal: 15, color: '#999', fontSize: 13 },
    loginWith: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 20,
    },
    socialBtn: {
        width: 54,
        height: 54,
        borderRadius: 15,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#EEE',
    },
    signupContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 30,
    },
    signupText: { fontSize: 14, color: '#666' },
    signupLink: { fontSize: 14, fontWeight: 'bold', color: '#4B2E2B' },
});
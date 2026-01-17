/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, Image, StyleSheet,
    PermissionsAndroid, Platform, Alert, ScrollView, ActivityIndicator, SafeAreaView
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Icon from '@react-native-vector-icons/ionicons';

const API_URL = 'https://web-app-backend-fv5s.onrender.com';

const ProfileScreen = () => {
    const [user, setUser] = useState({});
    const [isEditing, setIsEditing] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchUser = async () => {
            const storedUser = await AsyncStorage.getItem('user');
            if (storedUser) {
                setUser(JSON.parse(storedUser));
            }
        };
        fetchUser();
    }, []);

    const requestPermission = async () => {
        if (Platform.OS === 'android') {
            const permission = Platform.Version >= 33
                ? PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

            const granted = await PermissionsAndroid.request(permission, {
                title: 'Quyền truy cập ảnh',
                message: 'Ứng dụng cần quyền để chọn ảnh từ thư viện',
                buttonPositive: 'OK',
            });
            return granted === PermissionsAndroid.RESULTS.GRANTED;
        }
        return true;
    };

    const pickImage = async () => {
        const hasPermission = await requestPermission();
        if (!hasPermission) {
            Alert.alert('Thông báo', 'Bạn chưa cấp quyền truy cập ảnh');
            return;
        }

        launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, (response) => {
            if (response.didCancel) return;
            if (response.errorCode) {
                Alert.alert('Lỗi', response.errorMessage || 'Không thể chọn ảnh');
                return;
            }
            const asset = response.assets?.[0];
            setPreviewImage(asset.uri);
            setFile({
                uri: asset.uri,
                type: asset.type,
                name: asset.fileName || `avatar_${Date.now()}.jpg`,
            });
        });
    };

    const handleSave = async () => {
        try {
            setLoading(true);
            const formData = new FormData();
            formData.append('firstname', user.firstname);
            formData.append('lastname', user.lastname);
            formData.append('phone', user.phone);

            if (file) {
                formData.append('image', file);
            }

            const token = await AsyncStorage.getItem('token');
            const res = await axios.put(`${API_URL}/api/users/${user.id}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`,
                },
            });

            Alert.alert('Thành công', 'Cập nhật thông tin thành công!');
            setUser(res.data.data);
            await AsyncStorage.setItem('user', JSON.stringify(res.data.data));
            setIsEditing(false);
            setPreviewImage(null);
            setFile(null);
        } catch (err) {
            Alert.alert('Lỗi', 'Không thể cập nhật thông tin');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F9F5F0' }}>
            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

                {/* Header Profile */}
                <View style={styles.headerSection}>
                    <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={isEditing ? pickImage : null}
                        style={styles.avatarWrapper}
                    >
                        <Image
                            source={
                                previewImage ? { uri: previewImage } :
                                    user.image ? { uri: user.image } :
                                        require('../assets/img/avatar-placeholder.png')
                            }
                            style={styles.avatar}
                        />
                        {isEditing && (
                            <View style={styles.cameraIconBadge}>
                                <Icon name="camera" size={18} color="#FFF" />
                            </View>
                        )}
                    </TouchableOpacity>
                    <Text style={styles.userNameText}>{user.firstname} {user.lastname}</Text>
                    <Text style={styles.userEmailText}>{user.email}</Text>
                </View>

                {/* Form Section */}
                <View style={styles.formCard}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Họ</Text>
                        <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
                            <Icon name="person-outline" size={20} color="#8D7B68" />
                            <TextInput
                                style={styles.input}
                                value={user.lastname}
                                onChangeText={(text) => setUser({ ...user, lastname: text })}
                                editable={isEditing}
                            />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Tên</Text>
                        <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
                            <Icon name="person-outline" size={20} color="#8D7B68" />
                            <TextInput
                                style={styles.input}
                                value={user.firstname}
                                onChangeText={(text) => setUser({ ...user, firstname: text })}
                                editable={isEditing}
                            />
                        </View>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Số điện thoại</Text>
                        <View style={[styles.inputContainer, !isEditing && styles.disabledInput]}>
                            <Icon name="call-outline" size={20} color="#8D7B68" />
                            <TextInput
                                style={styles.input}
                                value={user.phone}
                                onChangeText={(text) => setUser({ ...user, phone: text })}
                                keyboardType="phone-pad"
                                editable={isEditing}
                            />
                        </View>
                    </View>
                </View>

                {/* Action Buttons */}
                <View style={styles.footerActions}>
                    {isEditing ? (
                        <View style={styles.editingActions}>
                            <TouchableOpacity
                                style={[styles.btnBase, styles.cancelBtn]}
                                onPress={() => {
                                    setIsEditing(false);
                                    setPreviewImage(null);
                                }}
                            >
                                <Text style={styles.cancelBtnText}>Hủy</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.btnBase, styles.saveBtn]}
                                onPress={handleSave}
                                disabled={loading}
                            >
                                {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Lưu thay đổi</Text>}
                            </TouchableOpacity>
                        </View>
                    ) : (
                        <TouchableOpacity
                            style={[styles.btnBase, styles.editBtn]}
                            onPress={() => setIsEditing(true)}
                        >
                            <Icon name="create-outline" size={20} color="#FFF" style={{ marginRight: 8 }} />
                            <Text style={styles.editBtnText}>Chỉnh sửa hồ sơ</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default ProfileScreen;

const styles = StyleSheet.create({
    container: { paddingBottom: 40 },
    headerSection: {
        alignItems: 'center',
        paddingVertical: 30,
        backgroundColor: '#FFF',
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        elevation: 4,
        shadowColor: '#4B2E2B',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
    },
    avatarWrapper: {
        position: 'relative',
        marginBottom: 15,
    },
    avatar: {
        width: 120,
        height: 120,
        borderRadius: 60,
        borderWidth: 4,
        borderColor: '#F9F5F0',
    },
    cameraIconBadge: {
        position: 'absolute',
        bottom: 5,
        right: 5,
        backgroundColor: '#4B2E2B',
        width: 34,
        height: 34,
        borderRadius: 17,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#FFF',
    },
    userNameText: { fontSize: 22, fontWeight: '800', color: '#4B2E2B' },
    userEmailText: { fontSize: 14, color: '#8D7B68', marginTop: 4 },
    formCard: {
        paddingHorizontal: 25,
        marginTop: 25,
    },
    inputGroup: { marginBottom: 20 },
    label: { fontSize: 14, fontWeight: '700', color: '#4B2E2B', marginBottom: 8, marginLeft: 4 },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF',
        borderRadius: 15,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: '#EAE0D5',
    },
    disabledInput: { backgroundColor: '#F0F0F0', borderColor: '#F0F0F0' },
    input: {
        flex: 1,
        paddingVertical: 12,
        paddingHorizontal: 10,
        fontSize: 16,
        color: '#4B2E2B',
    },
    footerActions: { paddingHorizontal: 25, marginTop: 10 },
    btnBase: {
        height: 55,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    editBtn: { backgroundColor: '#4B2E2B', elevation: 4 },
    editBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
    editingActions: { flexDirection: 'row', gap: 12 },
    cancelBtn: { flex: 1, backgroundColor: '#FFF', borderWidth: 1, borderColor: '#4B2E2B' },
    cancelBtnText: { color: '#4B2E2B', fontWeight: '700' },
    saveBtn: { flex: 2, backgroundColor: '#4B2E2B' },
    saveBtnText: { color: '#FFF', fontWeight: '700' },
});
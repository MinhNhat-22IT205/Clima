import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
  ImageBackground,
  Dimensions,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';

const { width, height } = Dimensions.get('window');

// Thay thế bằng API key thực của bạn từ OpenWeatherMap
const API_KEY = 'bd5e378503939ddaee76f12ad7a97608';
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

export default function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const getWeatherByCity = async (cityName) => {
    if (!cityName.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập tên thành phố');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${API_URL}?q=${encodeURIComponent(cityName)}&appid=${API_KEY}&units=metric&lang=vi`
      );
      const data = await response.json();

      if (response.ok) {
        setWeather(data);
      } else {
        Alert.alert('Lỗi', data.message || 'Không tìm thấy thành phố');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể kết nối đến server. Vui lòng thử lại sau.');
      console.error('Weather API Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLocationWeather = async () => {
    setLocationLoading(true);
    try {
      // Yêu cầu quyền truy cập vị trí
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Lỗi', 'Cần cấp quyền truy cập vị trí để sử dụng tính năng này');
        setLocationLoading(false);
        return;
      }

      // Lấy vị trí hiện tại
      let location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      // Gọi API thời tiết với tọa độ
      const response = await fetch(
        `${API_URL}?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric&lang=vi`
      );
      const data = await response.json();

      if (response.ok) {
        setWeather(data);
        setCity(data.name);
      } else {
        Alert.alert('Lỗi', 'Không thể lấy thông tin thời tiết cho vị trí hiện tại');
      }
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể lấy vị trí hiện tại. Vui lòng thử lại sau.');
      console.error('Location Error:', error);
    } finally {
      setLocationLoading(false);
    }
  };

  const getWeatherIcon = (weatherMain, isDay = true) => {
    const weatherIcons = {
      'Clear': isDay ? '☀️' : '🌙',
      'Clouds': '☁️',
      'Rain': '🌧️',
      'Drizzle': '🌦️',
      'Thunderstorm': '⛈️',
      'Snow': '❄️',
      'Mist': '🌫️',
      'Smoke': '💨',
      'Haze': '🌫️',
      'Dust': '💨',
      'Fog': '🌫️',
      'Sand': '💨',
      'Ash': '💨',
      'Squall': '💨',
      'Tornado': '🌪️'
    };
    return weatherIcons[weatherMain] || '🌤️';
  };

  const getGradientColors = (weatherMain) => {
    const gradients = {
      'Clear': ['#4facfe', '#00f2fe'],
      'Clouds': ['#667db6', '#0082c8'],
      'Rain': ['#536976', '#292e49'],
      'Drizzle': ['#74b9ff', '#0984e3'],
      'Thunderstorm': ['#2c3e50', '#34495e'],
      'Snow': ['#ddd6f3', '#faaca8'],
      'Mist': ['#bdc3c7', '#2c3e50'],
      'Smoke': ['#757f9a', '#d7dde8'],
      'Haze': ['#ffecd2', '#fcb69f'],
      'Dust': ['#d7816a', '#bd4f6c'],
      'Fog': ['#89f7fe', '#66a6ff'],
      'Sand': ['#fdbb2d', '#22c1c3'],
      'Ash': ['#4b6cb7', '#182848'],
      'Squall': ['#396afc', '#2948ff'],
      'Tornado': ['#434343', '#000000']
    };
    return gradients[weatherMain] || ['#74b9ff', '#0984e3'];
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp * 1000);
    const options = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return date.toLocaleDateString('vi-VN', options);
  };

  const currentGradient = weather 
    ? getGradientColors(weather.weather[0].main)
    : ['#74b9ff', '#0984e3'];

  return (
    <LinearGradient
      colors={currentGradient}
      style={styles.container}
    >
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>🌤️ Clima</Text>
          <Text style={styles.subtitle}>Thông tin thời tiết</Text>
        </View>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Nhập tên thành phố..."
            placeholderTextColor="rgba(255,255,255,0.7)"
            value={city}
            onChangeText={setCity}
            onSubmitEditing={() => getWeatherByCity(city)}
          />
          <TouchableOpacity 
            style={styles.searchButton}
            onPress={() => getWeatherByCity(city)}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.searchButtonText}>🔍</Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.locationButton}
          onPress={getCurrentLocationWeather}
          disabled={locationLoading}
        >
          {locationLoading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.locationButtonText}>📍 Vị trí hiện tại</Text>
          )}
        </TouchableOpacity>

        {weather && (
          <View style={styles.weatherContainer}>
            {/* Main Weather Card */}
            <View style={styles.weatherCard}>
              <Text style={styles.cityName}>{weather.name}, {weather.sys.country}</Text>
              <View style={styles.mainWeatherInfo}>
                <Text style={styles.weatherIcon}>
                  {getWeatherIcon(weather.weather[0].main)}
                </Text>
                <View style={styles.temperatureContainer}>
                  <Text style={styles.temperature}>
                    {Math.round(weather.main.temp)}°
                  </Text>
                  <View style={styles.tempDetails}>
                    <Text style={styles.weatherDescription}>
                      {weather.weather[0].description.charAt(0).toUpperCase() + weather.weather[0].description.slice(1)}
                    </Text>
                    <Text style={styles.feelsLike}>
                      Cảm giác như {Math.round(weather.main.feels_like)}°
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Horizontal Weather Details */}
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.horizontalScroll}
              contentContainerStyle={styles.horizontalContent}
            >
              <View style={styles.detailCard}>
                <Text style={styles.detailIcon}>🌡️</Text>
                <Text style={styles.detailTitle}>Min/Max</Text>
                <Text style={styles.detailValue}>
                  {Math.round(weather.main.temp_min)}° / {Math.round(weather.main.temp_max)}°
                </Text>
              </View>
              
              <View style={styles.detailCard}>
                <Text style={styles.detailIcon}>💧</Text>
                <Text style={styles.detailTitle}>Độ ẩm</Text>
                <Text style={styles.detailValue}>{weather.main.humidity}%</Text>
              </View>
              
              <View style={styles.detailCard}>
                <Text style={styles.detailIcon}>🌪️</Text>
                <Text style={styles.detailTitle}>Gió</Text>
                <Text style={styles.detailValue}>{weather.wind.speed} m/s</Text>
              </View>
              
              <View style={styles.detailCard}>
                <Text style={styles.detailIcon}>🗜️</Text>
                <Text style={styles.detailTitle}>Áp suất</Text>
                <Text style={styles.detailValue}>{weather.main.pressure} hPa</Text>
              </View>

              {weather.visibility && (
                <View style={styles.detailCard}>
                  <Text style={styles.detailIcon}>👁️</Text>
                  <Text style={styles.detailTitle}>Tầm nhìn</Text>
                  <Text style={styles.detailValue}>{weather.visibility / 1000} km</Text>
                </View>
              )}

              <View style={styles.detailCard}>
                <Text style={styles.detailIcon}>☁️</Text>
                <Text style={styles.detailTitle}>Mây</Text>
                <Text style={styles.detailValue}>{weather.clouds.all}%</Text>
              </View>

              <View style={styles.detailCard}>
                <Text style={styles.detailIcon}>🌅</Text>
                <Text style={styles.detailTitle}>Mặt trời mọc</Text>
                <Text style={styles.detailValue}>
                  {new Date(weather.sys.sunrise * 1000).toLocaleTimeString('vi-VN', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </Text>
              </View>

              <View style={styles.detailCard}>
                <Text style={styles.detailIcon}>🌇</Text>
                <Text style={styles.detailTitle}>Mặt trời lặn</Text>
                <Text style={styles.detailValue}>
                  {new Date(weather.sys.sunset * 1000).toLocaleTimeString('vi-VN', { 
                    hour: '2-digit', 
                    minute: '2-digit' 
                  })}
                </Text>
              </View>
            </ScrollView>

            <Text style={styles.updateTime}>
              Cập nhật: {formatDate(weather.dt)}
            </Text>
          </View>
        )}

        {!weather && !loading && (
          <View style={styles.placeholderContainer}>
            <Text style={styles.placeholderIcon}>🌍</Text>
            <Text style={styles.placeholderText}>
              Nhập tên thành phố hoặc sử dụng vị trí hiện tại để xem thông tin thời tiết
            </Text>
          </View>
        )}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: StatusBar.currentHeight + 20,
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginTop: 5,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 15,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 15,
    fontSize: 16,
    color: '#fff',
    marginRight: 10,
    backdropFilter: 'blur(10px)',
  },
  searchButton: {
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 25,
    padding: 15,
    minWidth: 50,
    alignItems: 'center',
  },
  searchButtonText: {
    fontSize: 18,
  },
  locationButton: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignItems: 'center',
    marginBottom: 30,
    alignSelf: 'center',
  },
  locationButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  weatherContainer: {
    flex: 1,
  },
  weatherCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 25,
    padding: 25,
    marginBottom: 20,
    backdropFilter: 'blur(20px)',
  },
  cityName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
    textAlign: 'center',
  },
  mainWeatherInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  weatherIcon: {
    fontSize: 64,
    marginRight: 15,
  },
  temperatureContainer: {
    flex: 1,
    alignItems: 'flex-end',
  },
  temperature: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  tempDetails: {
    alignItems: 'flex-end',
    marginTop: 5,
  },
  weatherDescription: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 2,
  },
  feelsLike: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  horizontalScroll: {
    marginBottom: 20,
  },
  horizontalContent: {
    paddingHorizontal: 0,
  },
  detailCard: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 15,
    padding: 15,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  detailIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  detailTitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 5,
    textAlign: 'center',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  updateTime: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'center',
    marginTop: 10,
  },
  placeholderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    minHeight: 300,
  },
  placeholderIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  placeholderText: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 24,
  },
});

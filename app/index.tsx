import React, { useState, useEffect } from 'react';
import {StyleSheet,Text,View,FlatList,ActivityIndicator,RefreshControl,Button, Image} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import {Stack} from 'expo-router';

interface CryptoAsset {
  id: string;
  market_cap_rank: number;
  symbol: string;
  name: string;
  current_price: number;
  price_change_percentage_24h: number;
  image: string;
}

export default function App() {
  const [data, setData] = useState<CryptoAsset[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCryptoData = async () => {
    try {
      setError(null);

      const response = await fetch('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=20&page=1');
      
      if (!response.ok) {
        throw new Error(`Помилка сервера: ${response.status}`);
      }

      const json = await response.json();
      setData(json); 
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCryptoData();
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchCryptoData();
  };

  const renderItem = ({ item }: { item: CryptoAsset }) => {
    const price = item.current_price.toFixed(2);
    const changeValue = item.price_change_percentage_24h || 0; 
    const change = changeValue.toFixed(2);
    const isPositive = changeValue >= 0;

    return (
      <View style={styles.card}>
        <View style={styles.leftContent}>
          <Text style={styles.rank}>{item.market_cap_rank}</Text>
          <Image
            source={{uri: item.image }}
            style={styles.logo}
          />
          <View>
            <Text style={styles.name}>{item.name}</Text>
            {/* Піднімаємо регістр символу (btc -> BTC) */}
            <Text style={styles.symbol}>{item.symbol.toUpperCase()}</Text>
          </View>
        </View>
        <View style={styles.rightContent}>
          <Text style={styles.price}>${price}</Text>
          <Text style={[styles.change, { color: isPositive ? '#4CAF50' : '#F44336' }]}>
            {isPositive ? '+' : ''}{change}%
          </Text>
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Завантаження курсів...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <MaterialIcons name="error-outline" size={60} color="#F44336" />
        <Text style={{ color: '#F44336', fontSize: 18, marginVertical: 15, textAlign: 'center' }}>
          Упс! {error}
        </Text>
        <Button title="Спробувати ще раз" onPress={fetchCryptoData} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Stack.Screen options={{ headerShown: false }}/>

      <Text style={styles.headerTitle}>Крипто Маркет</Text>
      
      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContainer}
        refreshControl={
          <RefreshControl 
            refreshing={isRefreshing} 
            onRefresh={handleRefresh} 
            tintColor="#2196F3"
            colors={['#2196F3']}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  logo: {width: 32, height: 32, marginRight: 15},
  container: { flex: 1, backgroundColor: '#121212' },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000000', padding: 20 },
  loadingText: { marginTop: 10, fontSize: 16, color: '#666' },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: '#ffea00', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 15 },
  listContainer: { paddingHorizontal: 15, paddingBottom: 20 },
  card: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#484646', padding: 15, borderRadius: 12, marginBottom: 10, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 4 },
  leftContent: { flexDirection: 'row', alignItems: 'center' },
  rank: { fontSize: 16, fontWeight: 'bold', color: '#999', width: 30 },
  name: { fontSize: 16, fontWeight: 'bold', color: '#ffffff' },
  symbol: { fontSize: 14, color: '#cbc9c9', marginTop: 2 },
  rightContent: { alignItems: 'flex-end' },
  price: { fontSize: 16, fontWeight: 'bold', color: '#ffffff' },
  change: { fontSize: 14, fontWeight: '600', marginTop: 2 },
});
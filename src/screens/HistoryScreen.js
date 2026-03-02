import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { formatDate } from '../services/storageService';

export default function HistoryScreen({ navigation }) {
  const { t, scannedProducts, removeProduct, clearProducts } = useApp();

  const handleDelete = (productId, productName) => {
    Alert.alert(
      t.delete,
      `Remove "${productName}" from history?`,
      [
        { text: t.cancel, style: 'cancel' },
        { text: t.delete, style: 'destructive', onPress: () => removeProduct(productId) },
      ]
    );
  };

  const handleClearAll = () => {
    if (scannedProducts.length === 0) return;
    Alert.alert(t.clear_history, t.clear_history_confirm, [
      { text: t.cancel, style: 'cancel' },
      { text: t.confirm, style: 'destructive', onPress: clearProducts },
    ]);
  };

  const renderItem = ({ item }) => {
    const name = item.data?.name || 'Unknown Product';
    const brand = item.data?.brand;
    const category = item.data?.category;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('ProductDetail', { product: item })}
        activeOpacity={0.75}
      >
        {/* Thumbnail */}
        {item.imageUri ? (
          <Image source={{ uri: item.imageUri }} style={styles.thumbnail} />
        ) : (
          <View style={[styles.thumbnail, styles.noImage]}>
            <Ionicons name="image-outline" size={30} color="#ccc" />
          </View>
        )}

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.productName} numberOfLines={2}>
            {name}
          </Text>
          {brand ? <Text style={styles.brand} numberOfLines={1}>{brand}</Text> : null}
          {category ? (
            <View style={styles.chip}>
              <Text style={styles.chipText}>{category}</Text>
            </View>
          ) : null}
          <Text style={styles.date}>{formatDate(item.scannedAt)}</Text>
        </View>

        {/* Delete */}
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDelete(item.id, name)}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="trash-outline" size={20} color="#e53935" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyBox}>
      <Ionicons name="bag-handle-outline" size={80} color="#ddd" />
      <Text style={styles.emptyTitle}>{t.no_history}</Text>
      <Text style={styles.emptySub}>{t.no_history_subtitle}</Text>
      <TouchableOpacity
        style={styles.goScanBtn}
        onPress={() => navigation.getParent()?.navigate('ScanTab')}
      >
        <Ionicons name="camera-outline" size={20} color="#fff" />
        <Text style={styles.goScanText}>{t.scan}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t.history_title}</Text>
        {scannedProducts.length > 0 && (
          <TouchableOpacity onPress={handleClearAll} style={styles.clearBtn}>
            <Ionicons name="trash-outline" size={22} color="#e53935" />
          </TouchableOpacity>
        )}
      </View>

      {/* Count badge */}
      {scannedProducts.length > 0 && (
        <View style={styles.countBar}>
          <Text style={styles.countText}>
            {scannedProducts.length} {scannedProducts.length === 1 ? 'product' : 'products'} saved
          </Text>
        </View>
      )}

      <FlatList
        data={scannedProducts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.list,
          scannedProducts.length === 0 && styles.listEmpty,
        ]}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f0',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 21,
    fontWeight: '700',
    color: '#222',
  },
  clearBtn: { padding: 6 },
  countBar: {
    backgroundColor: '#e8f5e9',
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: '#c8e6c9',
  },
  countText: {
    color: '#1a7c4a',
    fontSize: 13,
    fontWeight: '500',
  },
  list: {
    padding: 14,
    gap: 12,
  },
  listEmpty: {
    flex: 1,
  },
  // Card
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 14,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 5,
    elevation: 3,
  },
  thumbnail: {
    width: 100,
    height: 110,
    resizeMode: 'cover',
  },
  noImage: {
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
    gap: 4,
  },
  productName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#222',
  },
  brand: {
    fontSize: 13,
    color: '#666',
  },
  chip: {
    alignSelf: 'flex-start',
    backgroundColor: '#e8f5e9',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  chipText: {
    color: '#1a7c4a',
    fontSize: 11,
    fontWeight: '600',
  },
  date: {
    fontSize: 11,
    color: '#aaa',
    marginTop: 2,
  },
  deleteBtn: {
    padding: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Empty state
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#bbb',
    marginTop: 18,
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 28,
  },
  goScanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1a7c4a',
    paddingHorizontal: 26,
    paddingVertical: 13,
    borderRadius: 13,
    gap: 8,
  },
  goScanText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
});

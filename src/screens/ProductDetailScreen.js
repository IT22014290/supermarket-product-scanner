import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { formatDate } from '../services/storageService';

export default function ProductDetailScreen({ navigation, route }) {
  const { product } = route.params;
  const { t, addProduct } = useApp();
  const [saved, setSaved] = useState(false);

  const data = product.data || {};

  const handleSave = async () => {
    if (saved) return;
    await addProduct(product);
    setSaved(true);
    Alert.alert('', t.product_saved, [{ text: t.ok }]);
  };

  const isValidValue = (val) =>
    val !== null && val !== undefined && val !== 'null' && String(val).trim() !== '';

  const renderField = (label, value) => {
    if (!isValidValue(value)) return null;
    return (
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <Text style={styles.fieldValue}>{String(value)}</Text>
      </View>
    );
  };

  const renderList = (label, items) => {
    if (!Array.isArray(items) || items.length === 0) return null;
    const valid = items.filter((i) => isValidValue(i));
    if (valid.length === 0) return null;
    return (
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>{label}</Text>
        {valid.map((item, index) => (
          <Text key={index} style={styles.listItem}>
            {'• '}{item}
          </Text>
        ))}
      </View>
    );
  };

  const renderNutrition = (info) => {
    if (!info || typeof info !== 'object') return null;
    const entries = Object.entries(info).filter(([, v]) => isValidValue(v));
    if (entries.length === 0) return null;
    return (
      <View style={styles.field}>
        <Text style={styles.fieldLabel}>{t.nutritional_info}</Text>
        <View style={styles.nutritionGrid}>
          {entries.map(([key, value]) => (
            <View key={key} style={styles.nutritionCell}>
              <Text style={styles.nutritionValue}>{value}</Text>
              <Text style={styles.nutritionKey}>{key}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  // Product not detected
  if (!data.detected) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color="#1a7c4a" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{t.product_details}</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.notDetectedBox}>
          <Ionicons name="alert-circle-outline" size={70} color="#ccc" />
          <Text style={styles.notDetectedTitle}>{t.not_detected}</Text>
          <Text style={styles.notDetectedSub}>
            {isValidValue(data.reason) ? data.reason : t.try_again}
          </Text>
          <TouchableOpacity style={styles.tryAgainBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="camera-outline" size={18} color="#fff" />
            <Text style={styles.tryAgainBtnText}>{t.scan_again}</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1a7c4a" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t.product_details}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Product photo */}
        {product.imageUri ? (
          <Image source={{ uri: product.imageUri }} style={styles.productImage} />
        ) : null}

        {/* Name banner */}
        <View style={styles.banner}>
          <Text style={styles.bannerName}>{data.name || 'Unknown Product'}</Text>
          {isValidValue(data.brand) && (
            <Text style={styles.bannerBrand}>{data.brand}</Text>
          )}
          {isValidValue(data.category) && (
            <View style={styles.categoryChip}>
              <Text style={styles.categoryChipText}>{data.category}</Text>
            </View>
          )}
        </View>

        {/* Details card */}
        <View style={styles.card}>
          {renderField(t.description, data.description)}
          {renderField(t.price_estimate, data.price_estimate)}
          {renderField(t.weight, data.weight)}
          {renderField(t.expiry_date, data.expiry_date)}
          {renderField(t.country_of_origin, data.country_of_origin)}
          {renderField(t.barcode, data.barcode)}
          {renderList(t.ingredients, data.ingredients)}
          {renderList(t.allergens, data.allergens)}
          {renderNutrition(data.nutritional_info)}
          {renderField(t.additional_info, data.additional_info)}

          {/* Scanned date — no divider at bottom */}
          <Text style={styles.dateText}>
            {t.scanned_on}: {formatDate(product.scannedAt)}
          </Text>
        </View>

        {/* Action buttons */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.saveBtn, saved && styles.saveBtnDone]}
            onPress={handleSave}
            disabled={saved}
          >
            <Ionicons name={saved ? 'bookmark' : 'bookmark-outline'} size={20} color="#fff" />
            <Text style={styles.saveBtnText}>
              {saved ? t.product_saved : t.save_product}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.scanAgainBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="camera-outline" size={20} color="#1a7c4a" />
            <Text style={styles.scanAgainBtnText}>{t.scan_again}</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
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
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  backBtn: { padding: 6 },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#222',
  },
  // Not detected
  notDetectedBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 36,
  },
  notDetectedTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#444',
    marginTop: 18,
    marginBottom: 10,
  },
  notDetectedSub: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 28,
  },
  tryAgainBtn: {
    flexDirection: 'row',
    backgroundColor: '#1a7c4a',
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 12,
    gap: 8,
    alignItems: 'center',
  },
  tryAgainBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  // Product image
  productImage: {
    width: '100%',
    height: 240,
    resizeMode: 'cover',
  },
  // Banner
  banner: {
    backgroundColor: '#1a7c4a',
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  bannerName: {
    fontSize: 21,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  bannerBrand: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.82)',
    marginBottom: 10,
  },
  categoryChip: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  categoryChipText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },
  // Details card
  card: {
    backgroundColor: '#fff',
    margin: 14,
    borderRadius: 14,
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 3,
  },
  field: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1a7c4a',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  fieldValue: {
    fontSize: 15,
    color: '#333',
    lineHeight: 22,
  },
  listItem: {
    fontSize: 14,
    color: '#444',
    lineHeight: 24,
  },
  nutritionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 4,
  },
  nutritionCell: {
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: 'center',
    minWidth: 75,
  },
  nutritionValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#222',
  },
  nutritionKey: {
    fontSize: 11,
    color: '#888',
    marginTop: 2,
    textTransform: 'capitalize',
  },
  dateText: {
    fontSize: 12,
    color: '#aaa',
    fontStyle: 'italic',
    marginTop: 4,
  },
  // Actions
  actions: {
    paddingHorizontal: 14,
    gap: 12,
  },
  saveBtn: {
    backgroundColor: '#1a7c4a',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 13,
    gap: 8,
  },
  saveBtnDone: {
    backgroundColor: '#4CAF50',
  },
  saveBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  scanAgainBtn: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 13,
    gap: 8,
    borderWidth: 2,
    borderColor: '#1a7c4a',
  },
  scanAgainBtnText: {
    color: '#1a7c4a',
    fontSize: 16,
    fontWeight: '600',
  },
});

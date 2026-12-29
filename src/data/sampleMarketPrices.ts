import type { MarketPriceRecord } from '../types';

const NOTE_ENAM = 'Sample — verify on e-NAM / Agmarknet';

function series(
  idPrefix: string,
  crop: string,
  market: string,
  state: string,
  prices: [number, number, number],
): MarketPriceRecord[] {
  const dates = ['2026-12-01', '2026-12-15', '2026-12-27'];
  return prices.map((pricePerQuintal, idx) => ({
    id: `${idPrefix}_${idx}`,
    crop,
    market,
    state,
    pricePerQuintal,
    priceDate: dates[idx],
    sourceNote: NOTE_ENAM,
  }));
}

/**
 * Pan-India sample reference mandi dataset covering all 28 Indian states + key UTs,
 * intentionally including BOTH rising (profit/gain) AND falling (loss/decline) trends.
 * Always clearly labeled as Sample benchmarks until live Agmarknet API key is connected.
 */
export const SAMPLE_MARKET_PRICES: MarketPriceRecord[] = [
  // Rising (Profit / Gainers) & Falling (Loss / Decliners) across all of India
  ...series('ap_chilli', 'Dry Chilli', 'Guntur Yard', 'Andhra Pradesh', [16200, 17150, 17800]),
  ...series('ar_ginger', 'Ginger', 'Itanagar Mandi', 'Arunachal Pradesh', [7800, 8150, 8520]),
  ...series('as_tea', 'Tea (Green Leaf)', 'Guwahati Auction', 'Assam', [2450, 2380, 2290]),
  ...series('br_maize', 'Maize', 'Gulabbagh Mandi', 'Bihar', [2180, 2240, 2310]),
  ...series('cg_paddy', 'Paddy (Common)', 'Raipur Mandi', 'Chhattisgarh', [2300, 2345, 2390]),
  ...series('ga_coconut', 'Coconut', 'Margao Market', 'Goa', [3150, 3040, 2910]),
  ...series('gj_groundnut', 'Groundnut', 'Rajkot APMC', 'Gujarat', [6180, 6410, 6580]),
  ...series('gj_cotton', 'Cotton', 'Amreli APMC', 'Gujarat', [7420, 7180, 6940]),
  ...series('hr_mustard', 'Mustard', 'Rewari Mandi', 'Haryana', [5650, 5810, 5980]),
  ...series('hp_apple', 'Apple', 'Shimla Fruit Mandi', 'Himachal Pradesh', [8600, 8240, 7890]),
  ...series('jh_arhar', 'Arhar (Tur Dal)', 'Ranchi Mandi', 'Jharkhand', [9850, 10240, 10680]),
  ...series('ka_tomato', 'Tomato', 'Kolar APMC', 'Karnataka', [2980, 2640, 2210]),
  ...series('ka_coffee', 'Coffee (Arabica)', 'Chikmagalur Yard', 'Karnataka', [24800, 25600, 26450]),
  ...series('kl_pepper', 'Black Pepper', 'Kochi Spice Market', 'Kerala', [56200, 58100, 59800]),
  ...series('kl_cardamom', 'Cardamom', 'Vandanmedu Auction', 'Kerala', [218000, 211500, 204800]),
  ...series('mp_soybean', 'Soybean', 'Indore Mandi', 'Madhya Pradesh', [4620, 4810, 4940]),
  ...series('mp_garlic', 'Garlic', 'Mandsaur Mandi', 'Madhya Pradesh', [14900, 13850, 12720]),
  ...series('mh_onion', 'Onion', 'Lasalgaon APMC', 'Maharashtra', [2960, 2740, 2410]),
  ...series('mh_grapes', 'Grapes', 'Nashik APMC', 'Maharashtra', [6450, 6820, 7260]),
  ...series('mn_rice', 'Black Rice', 'Imphal Mandi', 'Manipur', [8400, 8750, 9120]),
  ...series('ml_turmeric', 'Turmeric (Lakadong)', 'Shillong Market', 'Meghalaya', [15200, 15850, 16500]),
  ...series('mz_chilli', 'Dry Chilli', 'Aizawl Market', 'Mizoram', [18400, 17850, 17120]),
  ...series('nl_ginger', 'Ginger', 'Dimapur Mandi', 'Nagaland', [7400, 7690, 8050]),
  ...series('od_paddy', 'Paddy (Common)', 'Cuttack Mandi', 'Odisha', [2280, 2220, 2150]),
  ...series('pb_wheat', 'Wheat', 'Khanna Mandi', 'Punjab', [2425, 2480, 2545]),
  ...series('pb_potato', 'Potato', 'Jalandhar Mandi', 'Punjab', [1680, 1520, 1360]),
  ...series('rj_mustard', 'Mustard', 'Alwar Mandi', 'Rajasthan', [5720, 5890, 6080]),
  ...series('rj_jeera', 'Cumin (Jeera)', 'Unjha / Jodhpur Mandi', 'Rajasthan', [26400, 25100, 23850]),
  ...series('sk_cardamom', 'Large Cardamom', 'Gangtok Mandi', 'Sikkim', [118000, 122500, 126800]),
  ...series('tn_turmeric', 'Turmeric', 'Erode Mandi', 'Tamil Nadu', [13850, 14190, 14620]),
  ...series('tn_banana', 'Banana', 'Tiruchirappalli Market', 'Tamil Nadu', [3420, 3190, 2960]),
  ...series('ts_turmeric', 'Turmeric', 'Nizamabad Yard', 'Telangana', [13500, 13920, 14380]),
  ...series('ts_cotton', 'Cotton', 'Warangal Mandi', 'Telangana', [7310, 7090, 6820]),
  ...series('tr_pineapple', 'Pineapple', 'Agartala Mandi', 'Tripura', [3650, 3820, 4010]),
  ...series('up_potato', 'Potato', 'Agra Mandi', 'Uttar Pradesh', [1690, 1560, 1420]),
  ...series('up_sugarcane', 'Sugarcane (SAP Ref.)', 'Muzaffarnagar Mandi', 'Uttar Pradesh', [360, 370, 378]),
  ...series('uk_basmati', 'Basmati Paddy', 'Dehradun Mandi', 'Uttarakhand', [4120, 4290, 4460]),
  ...series('wb_paddy', 'Paddy (Common)', 'Burdwan Mandi', 'West Bengal', [2290, 2340, 2395]),
  ...series('wb_jute', 'Raw Jute', 'Kolkata Mandi', 'West Bengal', [5480, 5260, 4980]),
  // Key Union Territories
  ...series('dl_onion', 'Onion', 'Azadpur Mandi', 'Delhi', [3100, 2850, 2590]),
  ...series('dl_chana', 'Chickpea (Chana)', 'Narela Mandi', 'Delhi', [6120, 6280, 6460]),
  ...series('jk_saffron', 'Saffron (Ref./100g)', 'Pampore Market', 'Jammu & Kashmir', [18500, 19200, 19850]),
  ...series('py_groundnut', 'Groundnut', 'Puducherry Market', 'Puducherry', [6290, 6080, 5860]),
];

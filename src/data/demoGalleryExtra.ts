import heroAerialImg from '../assets/images/hero_farmland_aerial_1798383971207.jpg';
import smartIrrigationImg from '../assets/images/smart_irrigation_dawn_1798383974994.jpg';
import turmericImg from '../assets/images/crop_turmeric_root_1798464397971.jpg';
import groundnutImg from '../assets/images/crop_groundnut_peanut_1798464333926.jpg';
import paddyImg from '../assets/images/crop_paddy_rice_1798464335407.jpg';
import bananaImg from '../assets/images/crop_banana_g9_1798464338027.jpg';
import tractorSunriseImg from '../assets/images/botanical_hero_tractor_sunrise_1798465152953.jpg';
import farmCottageImg from '../assets/images/card_my_farms_cottage_1798465154042.jpg';
import milletsRagiImg from '../assets/images/crop_millets_ragi_1798464335319.jpg';
import tomatoFreshImg from '../assets/images/crop_tomato_fresh_1798464336722.jpg';
import polyhouseImg from '../assets/images/demo_polyhouse_farm_1798469905071.jpg';
import solarPumpImg from '../assets/images/demo_solar_pump_1798469906208.jpg';
import beekeepingImg from '../assets/images/demo_beekeeping_apiary_1798469904402.jpg';
import soilTestingImg from '../assets/images/demo_soil_testing_1798469903939.jpg';
import vermicompostImg from '../assets/images/demo_vermicompost_bed_1798469905706.jpg';
import dairyFarmImg from '../assets/images/demo_dairy_farm_1798469905563.jpg';
import droneSprayingImg from '../assets/images/demo_drone_spraying_1798469954387.jpg';
import mushroomUnitImg from '../assets/images/demo_mushroom_unit_1798469955007.jpg';
import sugarcaneHarvestImg from '../assets/images/demo_sugarcane_harvest_1798471353111.jpg';
import cottonBollsImg from '../assets/images/demo_cotton_bolls_1798471333179.jpg';
import onionCuringImg from '../assets/images/demo_onion_curing_1798471379610.jpg';
import hydroponicsGreensImg from '../assets/images/demo_hydroponics_greens_1798471330965.jpg';
import aquaculturePondImg from '../assets/images/demo_aquaculture_pond_1798471335563.jpg';
import spiceCardamomImg from '../assets/images/demo_spice_cardamom_1798471331079.jpg';
import weatherSkyImg from '../assets/images/card_live_weather_sky_1798465152604.jpg';
import goldenHarvestSunsetImg from '../assets/images/kpi_roi_golden_sunset_1798465150267.jpg';
import lushPlansFieldImg from '../assets/images/kpi_saved_plans_field_1798465153961.jpg';
import type { DemoMediaItem } from '../types';

export interface RegionalDemoImage extends DemoMediaItem {
  level: 'Basic' | 'Intermediate' | 'Advanced';
  originLang: 'ta' | 'ml';
}

/**
 * 40 curated regional Demo Images (20 Tamil + 20 Malayalam)
 * spanning Basic → Intermediate → Advanced agriculture visual guides.
 */
export const EXTRA_TAMIL_IMAGES: RegionalDemoImage[] = [
  { id: 'img_ta_01', kind: 'image', originLang: 'ta', level: 'Basic', title: 'தமிழ் [Basic]: மண் பரிசோதனை & pH அளவீடு', category: 'Soil', description: 'விதைப்புக்கு முன் மண்ணின் கார அமிலத் தன்மை மற்றும் சத்துக்களை அறியும் எளிய பரிசோதனை முறை.', mediaUrl: soilTestingImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ta_02', kind: 'image', originLang: 'ta', level: 'Basic', title: 'தமிழ் [Basic]: உழவு & நிலம் தயாரித்தல்', category: 'Soil', description: 'பருவமழைக்கு முன் டிராக்டர் கொண்டு காற்றோட்டமான விதைப்படுகை அமைக்கும் அடிப்படை செயல்முறை.', mediaUrl: tractorSunriseImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_03', kind: 'image', originLang: 'ta', level: 'Basic', title: 'தமிழ் [Basic]: மண்புழு உரம் மேடை அமைப்பு', category: 'Soil', description: 'பண்ணைக் கழிவுகளைச் சத்தான இயற்கை மண்புழு உரமாக மாற்றும் நிழல் படுகை வடிவமைப்பு.', mediaUrl: vermicompostImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_04', kind: 'image', originLang: 'ta', level: 'Basic', title: 'தமிழ் [Basic]: திருந்திய நெல் சாகுபடி (SRI)', category: 'Crops', description: 'அதிக இடைவெளியுடன் நாற்று நட்டு குறைந்த நீரில் கூடுதல் நெல் மகசூல் பெறும் முறை.', mediaUrl: paddyImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ta_05', kind: 'image', originLang: 'ta', level: 'Basic', title: 'தமிழ் [Basic]: ராகி சிறுதானிய சாகுபடி', category: 'Crops', description: 'வறட்சியைத் தாங்கி வளரும் கேழ்வரகு (ராகி) பயிர் மற்றும் அறுவடைத் தரம்.', mediaUrl: milletsRagiImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_06', kind: 'image', originLang: 'ta', level: 'Basic', title: 'தமிழ் [Basic]: தக்காளி தரப் பிரிப்பு & அறுவடை', category: 'Harvest', description: 'சந்தை விற்பனைக்காக பழுத்த தக்காளிகளைத் தரம் வாரியாகப் பிரிக்கும் சரியான முறை.', mediaUrl: tomatoFreshImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_07', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'தமிழ் [Intermediate]: வேர்க்கடலை உலர்த்துதல் & தரம்', category: 'Harvest', description: 'எண்ணெய் ஆலை மற்றும் விதை விற்பனைக்கு ஏற்ற வகையில் ஈரப்பதம் குறைய வேர்க்கடலை காயவைப்பு.', mediaUrl: groundnutImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_08', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'தமிழ் [Intermediate]: ஈரோடு மஞ்சள் கிழங்கு அறுவடை', category: 'Harvest', description: 'உயர் குர்குமின் சத்து கொண்ட மஞ்சள் கிழங்குகளைப் பிரித்து வேகவைத்து உலர வைக்கும் கட்டம்.', mediaUrl: turmericImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ta_09', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'தமிழ் [Intermediate]: G9 திசு வளர்ப்பு வாழை', category: 'Crops', description: 'ஒரே சீரான தார்களைப் பெற சொட்டு நீர் பாசனத்துடன் வளர்க்கப்படும் திசு வளர்ப்பு வாழைத் தோட்டம்.', mediaUrl: bananaImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_10', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'தமிழ் [Intermediate]: கரும்பு வரிசை இடைவெளி சாகுபடி', category: 'Crops', description: 'அதிக சூரிய ஒளி மற்றும் காற்றோட்டம் கிடைக்கும்படி அமைக்கப்பட்ட சொட்டு நீர் கரும்பு வயல்.', mediaUrl: sugarcaneHarvestImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_11', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'தமிழ் [Intermediate]: கரிசல் மண் பருத்தி சாகுபடி', category: 'Crops', description: 'ஈரப்பதம் காக்கும் கரிசல் மண்ணில் நன்கு வெடித்த வெள்ளை பருத்தி காய்கள்.', mediaUrl: cottonBollsImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_12', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'தமிழ் [Intermediate]: வெங்காயம் காற்றோட்ட சேமிப்பு', category: 'Harvest', description: 'அழுகல் இழப்பைக் குறைத்து நல்ல விலை கிடைக்கும் வரை வெங்காயம் சேமிக்கும் பட்டறை.', mediaUrl: onionCuringImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_13', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'தமிழ் [Intermediate]: சொட்டு நீர் பாசன குழாய் அமைப்பு', category: 'Irrigation', description: 'நேரடியாக வேர் பகுதிக்குத் தண்ணீர் வழங்கி ஆவியாதலைத் தடுக்கும் அதிகாலை சொட்டு நீர் பாசனம்.', mediaUrl: smartIrrigationImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ta_14', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'தமிழ் [Intermediate]: தேனீப் பெட்டி & மகரந்தச் சேர்க்கை', category: 'Farm Setup', description: 'வயல் ஓரங்களில் தேனீ வளர்ப்பதன் மூலம் கூடுதல் தேன் வருமானமும் அதிக பயிர் மகசூலும்.', mediaUrl: beekeepingImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_15', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'தமிழ் [Advanced]: சோலார் தண்ணீர் பம்பு (PM-KUSUM)', category: 'Irrigation', description: 'டீசல் மற்றும் மின்சாரச் செலவின்றி சூரிய மின்சக்தியில் இயங்கும் நீர்ப்பாசன பம்பு அமைப்பு.', mediaUrl: solarPumpImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ta_16', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'தமிழ் [Advanced]: அக்ரி டிரோன் நுண்ணிய மருந்து தெளிப்பு', category: 'Irrigation', description: 'நேரம் மற்றும் ஆட்கூலியைக் குறைத்து வயல் முழுவதும் சீராக மருந்து தெளிக்கும் நவீன டிரோன்.', mediaUrl: droneSprayingImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ta_17', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'தமிழ் [Advanced]: பசுமைக் குடில் காய்கறி சாகுபடி', category: 'Farm Setup', description: 'வெப்பநிலை மற்றும் ஈரப்பதம் கட்டுப்படுத்தப்பட்ட பாலிஹவுஸில் ஆண்டு முழுவதும் உயர் தர காய்கறி உற்பத்தி.', mediaUrl: polyhouseImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ta_18', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'தமிழ் [Advanced]: ஹைட்ரோபோனிக்ஸ் மண்ணில்லா கீரை', category: 'Farm Setup', description: '85% வரை குறைந்த நீரில் செங்குத்து NFT குழாய்கள் மூலம் வளர்க்கப்படும் நவீன கீரை சாகுபடி.', mediaUrl: hydroponicsGreensImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_19', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'தமிழ் [Advanced]: சூரிய காற்றோட்ட மீன் குளம்', category: 'Irrigation', description: 'நீரில் ஆக்சிஜன் அளவைச் சீராக வைத்திருக்கும் சோலார் பேடல் ஏரேட்டருடன் கூடிய மீன் பண்ணை.', mediaUrl: aquaculturePondImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ta_20', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'தமிழ் [Advanced]: மாதிரி ஒருங்கிணைந்த பண்ணை அமைப்பு', category: 'Farm Setup', description: 'பயிர் பாத்திகள், கால்நடைக் கொட்டகை மற்றும் சேமிப்பு அறை கொண்ட திட்டமிட்ட பண்ணை வடிவமைப்பு.', mediaUrl: heroAerialImg, thumbnailUrl: '', featured: true, active: true },
];

export const EXTRA_MALAYALAM_IMAGES: RegionalDemoImage[] = [
  { id: 'img_ml_01', kind: 'image', originLang: 'ml', level: 'Basic', title: 'മലയാളം [Basic]: മണ്ണ് പരിശോധന & pH അളവ്', category: 'Soil', description: 'വളപ്രയോഗത്തിന് മുൻപ് മണ്ണിന്റെ ഫലഭൂയിഷ്ഠതയും അമ്ലതയും കണ്ടെത്തുന്ന പ്രാഥമിക പരിശോധന.', mediaUrl: soilTestingImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ml_02', kind: 'image', originLang: 'ml', level: 'Basic', title: 'മലയാളം [Basic]: മണ്ണിര കമ്പോസ്റ്റ് തടം', category: 'Soil', description: 'കാർഷിക അവശിഷ്ടങ്ങൾ ഉപയോഗിച്ച് പോഷകസമ്പന്നമായ ജൈവവളം തയ്യാറാക്കുന്ന സംവിധാനം.', mediaUrl: vermicompostImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ml_03', kind: 'image', originLang: 'ml', level: 'Basic', title: 'മലയാളം [Basic]: മണ്ണൊരുക്കലും നിലം ഉഴലും', category: 'Soil', description: 'മഴക്കാല കൃഷിക്ക് മുന്നോടിയായി വായുസഞ്ചാരം ഉറപ്പാക്കുന്ന നിലമൊരുക്കൽ രീതി.', mediaUrl: tractorSunriseImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ml_04', kind: 'image', originLang: 'ml', level: 'Basic', title: 'മലയാളം [Basic]: കേരള നെൽകൃഷി & കതിർ', category: 'Crops', description: 'ശരിയായ ഇടയകലം നൽകി ഉയർന്ന വിളവ് നേടുന്ന ജൈവ നെൽകൃഷി മാതൃക.', mediaUrl: paddyImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ml_05', kind: 'image', originLang: 'ml', level: 'Basic', title: 'മലയാളം [Basic]: നേന്ത്രവാഴ & G9 കുല പരിചരണം', category: 'Crops', description: 'വിളഞ്ഞ വാഴക്കുലകളുടെ ഗുണനിലവാരം ഉയർത്തുന്ന തുള്ളിനനയും വളപ്രയോഗവും.', mediaUrl: bananaImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ml_06', kind: 'image', originLang: 'ml', level: 'Basic', title: 'മലയാളം [Basic]: വീട്ടുവളപ്പ് തക്കാളി വിളവെടുപ്പ്', category: 'Harvest', description: 'വിപണിയിലേക്ക് ഗുണനിലവാരമുള്ള തക്കാളി തിരഞ്ഞെടുത്ത് പാക്ക് ചെയ്യുന്ന രീതി.', mediaUrl: tomatoFreshImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ml_07', kind: 'image', originLang: 'ml', level: 'Intermediate', title: 'മലയാളം [Intermediate]: പശ്ചിമഘട്ട ഏലവും കുരുമുളകും', category: 'Crops', description: 'തണലും ഈർപ്പവും സമന്വയിപ്പിച്ച ബഹുനില ഏലം-കുരുമുളക് സുഗന്ധവ്യഞ്ജന കൃഷി.', mediaUrl: spiceCardamomImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ml_08', kind: 'image', originLang: 'ml', level: 'Intermediate', title: 'മലയാളം [Intermediate]: മഞ്ഞൾ കൃഷിയും സംസ്കരണവും', category: 'Harvest', description: 'ഉയർന്ന കുർക്കുമിൻ ഉള്ള മഞ്ഞൾ വേരുകൾ ശുദ്ധീകരിച്ച് ഉണക്കിയെടുക്കുന്ന ഘട്ടം.', mediaUrl: turmericImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ml_09', kind: 'image', originLang: 'ml', level: 'Intermediate', title: 'മലയാളം [Intermediate]: ചെറുധാന്യ റാഗി കൃഷി', category: 'Crops', description: 'ജലക്ഷാമത്തെ അതിജീവിച്ച് മികച്ച വില നേടുന്ന ആരോഗ്യകരമായ റാഗി വിളവെടുപ്പ്.', mediaUrl: milletsRagiImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ml_10', kind: 'image', originLang: 'ml', level: 'Intermediate', title: 'മലയാളം [Intermediate]: തുള്ളിനന ഡ്രിപ്പ് ഇറിഗേഷൻ', category: 'Irrigation', description: 'ചെടികളുടെ വേരിൽ നേരിട്ട് വെള്ളം എത്തിച്ച് ജലവും സമയവും ലാഭിക്കുന്ന രീതി.', mediaUrl: smartIrrigationImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ml_11', kind: 'image', originLang: 'ml', level: 'Intermediate', title: 'മലയാളം [Intermediate]: മൺസൂൺ കാലാവസ്ഥ നിരീക്ഷണം', category: 'Irrigation', description: 'മഴമേഘങ്ങൾ നിരീക്ഷിച്ച് വളപ്രയോഗവും ജലസേചനവും കൃത്യമായി ആസൂത്രണം ചെയ്യുക.', mediaUrl: weatherSkyImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ml_12', kind: 'image', originLang: 'ml', level: 'Intermediate', title: 'മലയാളം [Intermediate]: തേനീച്ച വളർത്തൽ യൂണിറ്റ്', category: 'Farm Setup', description: 'പരാഗണം വർദ്ധിപ്പിച്ച് വിളവും തേൻ വരുമാനവും ഒരുപോലെ നേടുന്ന തേനീച്ചപ്പെട്ടി നിര.', mediaUrl: beekeepingImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ml_13', kind: 'image', originLang: 'ml', level: 'Intermediate', title: 'മലയാളം [Intermediate]: ചെറുകിട ഡയറി ഫാം തൊഴുത്ത്', category: 'Farm Setup', description: 'പച്ചപ്പുല്ലും ശുദ്ധമായ വായുസഞ്ചാരവുമുള്ള ആധുനിക പശു ഫാം സംവിധാനം.', mediaUrl: dairyFarmImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ml_14', kind: 'image', originLang: 'ml', level: 'Intermediate', title: 'മലയാളം [Intermediate]: ഓയിസ്റ്റർ കൂൺ കൃഷി മുറി', category: 'Farm Setup', description: 'ചെറിയ മുറിയിൽ തൂക്കിയിട്ട കൂൺ ബാഗുകളിലൂടെ പ്രതിമാസ വരുമാനം നേടുന്ന യൂണിറ്റ്.', mediaUrl: mushroomUnitImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_ml_15', kind: 'image', originLang: 'ml', level: 'Advanced', title: 'മലയാളം [Advanced]: സോളാർ പമ്പ് ജലസേചനം', category: 'Irrigation', description: 'ഡീസലും വൈദ്യുതിയും ഇല്ലാതെ പ്രവർത്തിക്കുന്ന പരിസ്ഥിതി സൗഹൃദ സോളാർ പമ്പ്.', mediaUrl: solarPumpImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ml_16', kind: 'image', originLang: 'ml', level: 'Advanced', title: 'മലയാളം [Advanced]: ഹൈടെക് പോളിഹൗസ് പച്ചക്കറി', category: 'Farm Setup', description: 'കേരളത്തിലെ മഴക്കാലത്തും സുരക്ഷിതമായി പച്ചക്കറി ഉൽപാദിപ്പിക്കുന്ന പോളിഹൗസ്.', mediaUrl: polyhouseImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ml_17', kind: 'image', originLang: 'ml', level: 'Advanced', title: 'മലയാളം [Advanced]: ഹൈഡ്രോപോണിക്സ് മണ്ണില്ലാ കൃഷി', category: 'Farm Setup', description: 'പോഷകലായനി ഉപയോഗിച്ച് ലംബ ചാനലുകളിൽ വിഷരഹിത ഇലക്കറികൾ വളർത്താം.', mediaUrl: hydroponicsGreensImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ml_18', kind: 'image', originLang: 'ml', level: 'Advanced', title: 'മലയാളം [Advanced]: സോളാർ എറേറ്റർ മത്സ്യകൃഷി കുളം', category: 'Irrigation', description: 'വായുസഞ്ചാരം ഉറപ്പാക്കി ഉയർന്ന മത്സ്യോൽപാദനം നേടുന്ന ആധുനിക കുള സംവിധാനം.', mediaUrl: aquaculturePondImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ml_19', kind: 'image', originLang: 'ml', level: 'Advanced', title: 'മലയാളം [Advanced]: ഡ്രോൺ മരുന്ന് തളിക്കൽ', category: 'Irrigation', description: 'കൃഷിയിടത്തിൽ വേഗത്തിലും കൃത്യതയിലും സൂക്ഷ്മ സ്പ്രേയിംഗ് നടത്തുന്ന അഗ്രി ഡ്രോൺ.', mediaUrl: droneSprayingImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_ml_20', kind: 'image', originLang: 'ml', level: 'Advanced', title: 'മലയാളം [Advanced]: സംയോജിത ഫാം ലേഔട്ട് & വിളവെടുപ്പ്', category: 'Harvest', description: 'വിളവെടുപ്പ് സമയവും പച്ചപ്പ് നിറഞ്ഞ കൃഷിയിട ആസൂത്രണവും സമന്വയിപ്പിച്ച മോഡൽ.', mediaUrl: lushPlansFieldImg, thumbnailUrl: '', featured: false, active: true },
];

export const EXTRA_FARMING_PLUS25_IMAGES: RegionalDemoImage[] = [
  { id: 'img_fa_plus_01', kind: 'image', originLang: 'ta', level: 'Basic', title: 'Direct-Seeded Rice (DSR) Line Layout', category: 'Crops', description: 'Low-water dry paddy sowing rows cut transplanting labour by 40%.', mediaUrl: paddyImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_02', kind: 'image', originLang: 'ta', level: 'Basic', title: 'Green Manure Sunn Hemp Cover Crop', category: 'Soil', description: 'Legume cover plowed into topsoil boosts organic carbon & nitrogen naturally.', mediaUrl: lushPlansFieldImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_03', kind: 'image', originLang: 'ta', level: 'Basic', title: 'Raised-Bed Plastic Mulch & Drip', category: 'Irrigation', description: 'Silver-black mulch blocks weeds and locks root moisture in hot summers.', mediaUrl: smartIrrigationImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_04', kind: 'image', originLang: 'ta', level: 'Basic', title: 'Yellow Sticky Trap Pest Scouting', category: 'Crop Care', description: 'Non-chemical monitoring traps catch whiteflies & thrips early before outbreak.', mediaUrl: tomatoFreshImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_05', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Intercropping Turmeric With Banana', category: 'Crops', description: 'Shade-tolerant turmeric beneath banana rows lifts per-acre income safely.', mediaUrl: turmericImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_06', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'High-Density G9 Banana Propping', category: 'Crops', description: 'Bamboo propping prevents heavy wind lodging during bunch maturity.', mediaUrl: bananaImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_07', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Soil Health Card Sampling Grid', category: 'Soil', description: 'Zig-zag 8-point field core mixing gives accurate NPK & micronutrient test results.', mediaUrl: soilTestingImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_08', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'PM-KUSUM Solar Lift Pumping Unit', category: 'Irrigation', description: 'Grid-independent DC solar pump feeding overhead drip filter tanks.', mediaUrl: solarPumpImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_09', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Paired-Row Drip Sugarcane Field', category: 'Crops', description: 'Wide inter-row spacing allows mechanical weeding and 30% higher ratoon yield.', mediaUrl: sugarcaneHarvestImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_10', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Rainfed Finger Millet (Ragi) Head', category: 'Crops', description: 'Climate-resilient grain heads ready for threshing in low-rainfall red soil.', mediaUrl: milletsRagiImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_11', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Apiary Pollination Corner in Orchard', category: 'Farm Setup', description: '4–6 bee boxes per acre increase fruit-set pollination by 20–35%.', mediaUrl: beekeepingImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_12', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Vermibed Shade Net Moisture Check', category: 'Soil', description: 'Maintain 40% dampness and neem-cake layering for faster earthworm compost.', mediaUrl: vermicompostImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_13', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Cotton Clean Picking Separation', category: 'Harvest', description: 'First-pick boll grading keeps staple clean for higher spinning-mill price.', mediaUrl: cottonBollsImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_14', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Groundnut Strip-Drying on Tarps', category: 'Harvest', description: 'Off-soil tarp drying cuts aflatoxin moisture risk sharply post-digging.', mediaUrl: groundnutImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_15', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Dairy Loose-Housing Ventilation Barn', category: 'Farm Setup', description: 'Cross-ventilated shaded paddock cuts heat stress and lifts milk yield.', mediaUrl: dairyFarmImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_16', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Climate-Controlled Oyster Mushroom Shed', category: 'Farm Setup', description: 'Hanging substrate bags with fogger humidity deliver monthly harvest cycles.', mediaUrl: mushroomUnitImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_17', kind: 'image', originLang: 'ta', level: 'Intermediate', title: 'Field Onion Neck-Twist Curing', category: 'Harvest', description: '3-day shade neck curing extends bulb storage life before mandi dispatch.', mediaUrl: onionCuringImg, thumbnailUrl: '', featured: false, active: true },
  { id: 'img_fa_plus_18', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'Coloured Capsicum Polyhouse Trellis', category: 'Farm Setup', description: 'Vertical string training inside UV polyhouse maximizes grade-A fruit count.', mediaUrl: polyhouseImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_fa_plus_19', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'Precision Agri-Drone Micro Spray', category: 'Irrigation', description: '10-minute per-acre canopy spray saves 90% water and reduces operator exposure.', mediaUrl: droneSprayingImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_fa_plus_20', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'Vertical NFT Hydroponic Greens Tower', category: 'Farm Setup', description: 'Recirculating nutrient film tubes yield clean pesticide-free greens year-round.', mediaUrl: hydroponicsGreensImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_fa_plus_21', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'Biofloc / Aerated Fish Pond Bank', category: 'Irrigation', description: 'Solar paddle aeration stabilizes dissolved oxygen above 5 mg/L in summer.', mediaUrl: aquaculturePondImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_fa_plus_22', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'Western Ghats Multi-Tier Spice Plot', category: 'Crops', description: 'Shade-grown cardamom paired under silver-oak & black pepper vines.', mediaUrl: spiceCardamomImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_fa_plus_23', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'Monsoon Cloud Front Advisory Check', category: 'Irrigation', description: 'Hold foliar sprays 24 hours before rain cells cross district radar.', mediaUrl: weatherSkyImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_fa_plus_24', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'Integrated 2-Acre Farm Homestead Map', category: 'Farm Setup', description: 'Layout connecting field plots, compost pit, water pond & tool shed.', mediaUrl: farmCottageImg, thumbnailUrl: '', featured: true, active: true },
  { id: 'img_fa_plus_25', kind: 'image', originLang: 'ta', level: 'Advanced', title: 'Golden Hour Combined Yield Inspection', category: 'Harvest', description: 'Pre-harvest moisture sampling locks peak grain weight before combine arrival.', mediaUrl: goldenHarvestSunsetImg, thumbnailUrl: '', featured: true, active: true },
];

export const ALL_REGIONAL_EXTRA_IMAGES: RegionalDemoImage[] = [
  ...EXTRA_TAMIL_IMAGES,
  ...EXTRA_MALAYALAM_IMAGES,
  ...EXTRA_FARMING_PLUS25_IMAGES,
];

export const IMAGE_LEVEL_BY_ID: Record<string, 'Basic' | 'Intermediate' | 'Advanced'> =
  Object.fromEntries(ALL_REGIONAL_EXTRA_IMAGES.map((img) => [img.id, img.level]));

// Unused reference keep-alive check avoided cleanly
export const GALLERY_FALLBACK_ASSETS = { farmCottageImg, goldenHarvestSunsetImg };

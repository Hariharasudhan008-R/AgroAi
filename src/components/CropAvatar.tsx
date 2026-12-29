import groundnutImg from '../assets/images/crop_groundnut_peanut_1798464333926.jpg';
import turmericImg from '../assets/images/crop_turmeric_root_1798464397971.jpg';
import paddyImg from '../assets/images/crop_paddy_rice_1798464335407.jpg';
import tomatoImg from '../assets/images/crop_tomato_fresh_1798464336722.jpg';
import bananaImg from '../assets/images/crop_banana_g9_1798464338027.jpg';
import milletsImg from '../assets/images/crop_millets_ragi_1798464335319.jpg';

interface CropVisual {
  photo?: string;
  emoji: string;
  bgClass: string;
  ringClass: string;
}

function resolveCropVisual(nameOrId: string): CropVisual {
  const key = nameOrId.toLowerCase();

  if (key.includes('groundnut') || key.includes('peanut')) {
    return {
      photo: groundnutImg,
      emoji: '🥜',
      bgClass: 'from-amber-200 to-orange-100 dark:from-amber-900/60 dark:to-orange-950/60',
      ringClass: 'ring-amber-400/50 dark:ring-amber-400/35',
    };
  }
  if (key.includes('turmeric') || key.includes('haldi')) {
    return {
      photo: turmericImg,
      emoji: '🟠',
      bgClass: 'from-amber-300 to-yellow-100 dark:from-amber-800/60 dark:to-yellow-950/60',
      ringClass: 'ring-amber-500/50 dark:ring-amber-400/40',
    };
  }
  if (key.includes('paddy') || key.includes('rice')) {
    return {
      photo: paddyImg,
      emoji: '🌾',
      bgClass: 'from-yellow-200 to-emerald-100 dark:from-yellow-900/50 dark:to-emerald-950/60',
      ringClass: 'ring-yellow-400/55 dark:ring-yellow-300/35',
    };
  }
  if (key.includes('tomato')) {
    return {
      photo: tomatoImg,
      emoji: '🍅',
      bgClass: 'from-rose-200 to-red-100 dark:from-rose-900/55 dark:to-red-950/55',
      ringClass: 'ring-rose-400/50 dark:ring-rose-400/35',
    };
  }
  if (key.includes('banana')) {
    return {
      photo: bananaImg,
      emoji: '🍌',
      bgClass: 'from-yellow-200 to-lime-100 dark:from-yellow-900/55 dark:to-lime-950/55',
      ringClass: 'ring-yellow-400/55 dark:ring-yellow-300/35',
    };
  }
  if (key.includes('millet') || key.includes('ragi') || key.includes('bajra')) {
    return {
      photo: milletsImg,
      emoji: '🌾',
      bgClass: 'from-orange-200 to-amber-100 dark:from-orange-950/60 dark:to-amber-950/60',
      ringClass: 'ring-orange-400/45 dark:ring-orange-300/35',
    };
  }

  // Decorative gradient emblems for all other Indian crops, seeds & ventures
  if (key.includes('chilli') || key.includes('pepper')) {
    return {
      emoji: '🌶️',
      bgClass: 'from-red-200 to-orange-100 dark:from-red-950/70 dark:to-orange-900/50',
      ringClass: 'ring-red-400/45 dark:ring-red-400/35',
    };
  }
  if (key.includes('onion')) {
    return {
      emoji: '🧅',
      bgClass: 'from-purple-200 to-rose-100 dark:from-purple-950/65 dark:to-rose-950/55',
      ringClass: 'ring-purple-400/45 dark:ring-purple-300/35',
    };
  }
  if (key.includes('maize') || key.includes('corn')) {
    return {
      emoji: '🌽',
      bgClass: 'from-yellow-200 to-amber-100 dark:from-yellow-900/60 dark:to-amber-950/60',
      ringClass: 'ring-yellow-400/50 dark:ring-yellow-400/35',
    };
  }
  if (key.includes('cotton')) {
    return {
      emoji: '☁️',
      bgClass: 'from-sky-100 to-slate-100 dark:from-slate-700/60 dark:to-sky-950/60',
      ringClass: 'ring-sky-300/50 dark:ring-sky-300/30',
    };
  }
  if (key.includes('moringa') || key.includes('drumstick')) {
    return {
      emoji: '🌿',
      bgClass: 'from-emerald-200 to-green-100 dark:from-emerald-950/70 dark:to-green-900/55',
      ringClass: 'ring-emerald-400/50 dark:ring-emerald-400/35',
    };
  }
  if (key.includes('veg') || key.includes('organic')) {
    return {
      emoji: '🥬',
      bgClass: 'from-emerald-200 to-lime-100 dark:from-emerald-950/70 dark:to-lime-950/55',
      ringClass: 'ring-emerald-400/50 dark:ring-lime-400/35',
    };
  }
  if (key.includes('mushroom')) {
    return {
      emoji: '🍄',
      bgClass: 'from-stone-200 to-amber-100 dark:from-stone-800/70 dark:to-amber-950/55',
      ringClass: 'ring-stone-400/45 dark:ring-stone-300/30',
    };
  }
  if (key.includes('vermicompost') || key.includes('compost')) {
    return {
      emoji: '🪴',
      bgClass: 'from-amber-200 to-emerald-100 dark:from-amber-950/65 dark:to-emerald-950/65',
      ringClass: 'ring-emerald-500/40 dark:ring-emerald-400/35',
    };
  }
  if (key.includes('bee') || key.includes('honey') || key.includes('api')) {
    return {
      emoji: '🍯',
      bgClass: 'from-amber-300 to-yellow-100 dark:from-amber-900/70 dark:to-yellow-950/60',
      ringClass: 'ring-amber-400/60 dark:ring-amber-300/40',
    };
  }
  if (key.includes('polyhouse') || key.includes('capsicum')) {
    return {
      emoji: '🫑',
      bgClass: 'from-green-200 to-yellow-100 dark:from-green-950/70 dark:to-yellow-950/55',
      ringClass: 'ring-green-400/50 dark:ring-green-400/35',
    };
  }
  if (key.includes('dairy') || key.includes('fodder') || key.includes('milk')) {
    return {
      emoji: '🥛',
      bgClass: 'from-sky-100 to-emerald-100 dark:from-sky-950/65 dark:to-emerald-950/60',
      ringClass: 'ring-sky-300/50 dark:ring-sky-300/35',
    };
  }
  if (key.includes('poultry') || key.includes('hen') || key.includes('egg')) {
    return {
      emoji: '🐔',
      bgClass: 'from-orange-200 to-yellow-100 dark:from-orange-950/65 dark:to-yellow-950/55',
      ringClass: 'ring-orange-400/45 dark:ring-orange-300/35',
    };
  }
  if (key.includes('coconut')) {
    return {
      emoji: '🥥',
      bgClass: 'from-teal-100 to-amber-100 dark:from-teal-950/65 dark:to-amber-950/55',
      ringClass: 'ring-teal-400/45 dark:ring-teal-300/35',
    };
  }
  if (key.includes('mango')) {
    return {
      emoji: '🥭',
      bgClass: 'from-amber-200 to-orange-100 dark:from-amber-900/65 dark:to-orange-950/60',
      ringClass: 'ring-amber-400/55 dark:ring-amber-400/35',
    };
  }
  if (key.includes('wheat')) {
    return {
      emoji: '🌾',
      bgClass: 'from-yellow-200 to-amber-100 dark:from-yellow-900/55 dark:to-amber-950/55',
      ringClass: 'ring-yellow-400/50 dark:ring-yellow-400/35',
    };
  }
  if (key.includes('sugarcane') || key.includes('cane')) {
    return {
      emoji: '🎋',
      bgClass: 'from-lime-200 to-emerald-100 dark:from-lime-950/65 dark:to-emerald-950/60',
      ringClass: 'ring-lime-400/50 dark:ring-lime-400/35',
    };
  }
  if (key.includes('ginger')) {
    return {
      emoji: '🫚',
      bgClass: 'from-amber-200 to-stone-100 dark:from-amber-950/65 dark:to-stone-900/55',
      ringClass: 'ring-amber-400/45 dark:ring-amber-300/30',
    };
  }
  if (key.includes('garlic')) {
    return {
      emoji: '🧄',
      bgClass: 'from-stone-100 to-amber-50 dark:from-stone-800/70 dark:to-amber-950/50',
      ringClass: 'ring-stone-300/60 dark:ring-stone-300/30',
    };
  }
  if (key.includes('potato') || key.includes('tapioca')) {
    return {
      emoji: '🥔',
      bgClass: 'from-amber-200 to-orange-100 dark:from-amber-950/65 dark:to-orange-950/55',
      ringClass: 'ring-amber-400/45 dark:ring-amber-300/30',
    };
  }
  if (key.includes('brinjal') || key.includes('eggplant')) {
    return {
      emoji: '🍆',
      bgClass: 'from-purple-200 to-violet-100 dark:from-purple-950/70 dark:to-violet-950/55',
      ringClass: 'ring-purple-400/50 dark:ring-purple-300/35',
    };
  }
  if (key.includes('cabbage') || key.includes('cauliflower') || key.includes('broccoli')) {
    return {
      emoji: '🥦',
      bgClass: 'from-emerald-200 to-lime-100 dark:from-emerald-950/70 dark:to-lime-950/55',
      ringClass: 'ring-emerald-400/45 dark:ring-emerald-300/35',
    };
  }
  if (key.includes('carrot') || key.includes('beetroot')) {
    return {
      emoji: '🥕',
      bgClass: 'from-orange-200 to-amber-100 dark:from-orange-950/70 dark:to-amber-950/55',
      ringClass: 'ring-orange-400/50 dark:ring-orange-300/35',
    };
  }
  if (key.includes('okra') || key.includes('bhindi') || key.includes('spinach') || key.includes('leafy') || key.includes('coriander') || key.includes('fenugreek') || key.includes('methi') || key.includes('hydroponic')) {
    return {
      emoji: '🌿',
      bgClass: 'from-green-200 to-emerald-100 dark:from-green-950/70 dark:to-emerald-950/55',
      ringClass: 'ring-green-400/50 dark:ring-emerald-300/35',
    };
  }
  if (key.includes('sweet potato')) {
    return {
      emoji: '🍠',
      bgClass: 'from-rose-200 to-amber-100 dark:from-rose-950/65 dark:to-amber-950/55',
      ringClass: 'ring-rose-400/45 dark:ring-rose-300/35',
    };
  }
  if (key.includes('chana') || key.includes('chickpea') || key.includes('tur') || key.includes('moong') || key.includes('urad') || key.includes('masoor') || key.includes('lentil') || key.includes('cowpea') || key.includes('rajma') || key.includes('soybean') || key.includes('pulse')) {
    return {
      emoji: '🫘',
      bgClass: 'from-amber-200 to-lime-100 dark:from-amber-950/65 dark:to-lime-950/55',
      ringClass: 'ring-amber-400/50 dark:ring-amber-300/35',
    };
  }
  if (key.includes('sunflower')) {
    return {
      emoji: '🌻',
      bgClass: 'from-yellow-200 to-amber-100 dark:from-yellow-900/65 dark:to-amber-950/55',
      ringClass: 'ring-yellow-400/55 dark:ring-yellow-300/40',
    };
  }
  if (key.includes('mustard') || key.includes('sesame') || key.includes('castor') || key.includes('cumin') || key.includes('jeera')) {
    return {
      emoji: '🌼',
      bgClass: 'from-yellow-200 to-orange-100 dark:from-yellow-900/60 dark:to-orange-950/55',
      ringClass: 'ring-yellow-400/50 dark:ring-yellow-300/35',
    };
  }
  if (key.includes('jowar') || key.includes('barley') || key.includes('quinoa') || key.includes('buckwheat')) {
    return {
      emoji: '🌾',
      bgClass: 'from-amber-200 to-yellow-100 dark:from-amber-950/65 dark:to-yellow-950/55',
      ringClass: 'ring-amber-400/45 dark:ring-amber-300/35',
    };
  }
  if (key.includes('tea')) {
    return {
      emoji: '🍵',
      bgClass: 'from-emerald-200 to-teal-100 dark:from-emerald-950/70 dark:to-teal-950/55',
      ringClass: 'ring-emerald-400/50 dark:ring-teal-300/35',
    };
  }
  if (key.includes('coffee')) {
    return {
      emoji: '☕',
      bgClass: 'from-stone-300 to-amber-100 dark:from-stone-800/75 dark:to-amber-950/60',
      ringClass: 'ring-amber-500/45 dark:ring-amber-400/30',
    };
  }
  if (key.includes('rubber') || key.includes('jute')) {
    return {
      emoji: '🌳',
      bgClass: 'from-emerald-200 to-stone-100 dark:from-emerald-950/70 dark:to-stone-900/60',
      ringClass: 'ring-emerald-500/40 dark:ring-emerald-400/30',
    };
  }
  if (key.includes('cardamom') || key.includes('saffron')) {
    return {
      emoji: '✨',
      bgClass: 'from-rose-200 to-amber-100 dark:from-rose-950/65 dark:to-amber-950/60',
      ringClass: 'ring-amber-400/55 dark:ring-amber-300/40',
    };
  }
  if (key.includes('grape')) {
    return {
      emoji: '🍇',
      bgClass: 'from-purple-200 to-fuchsia-100 dark:from-purple-950/70 dark:to-fuchsia-950/55',
      ringClass: 'ring-purple-400/50 dark:ring-purple-300/35',
    };
  }
  if (key.includes('apple')) {
    return {
      emoji: '🍎',
      bgClass: 'from-rose-200 to-red-100 dark:from-rose-950/70 dark:to-red-950/55',
      ringClass: 'ring-rose-400/50 dark:ring-rose-300/35',
    };
  }
  if (key.includes('pomegranate') || key.includes('litchi') || key.includes('dragon')) {
    return {
      emoji: '🌺',
      bgClass: 'from-pink-200 to-rose-100 dark:from-pink-950/70 dark:to-rose-950/55',
      ringClass: 'ring-pink-400/50 dark:ring-pink-300/35',
    };
  }
  if (key.includes('papaya') || key.includes('guava')) {
    return {
      emoji: '🍈',
      bgClass: 'from-lime-200 to-orange-100 dark:from-lime-950/65 dark:to-orange-950/55',
      ringClass: 'ring-lime-400/50 dark:ring-lime-300/35',
    };
  }
  if (key.includes('citrus') || key.includes('mosambi') || key.includes('orange') || key.includes('kinnow')) {
    return {
      emoji: '🍊',
      bgClass: 'from-orange-200 to-yellow-100 dark:from-orange-950/70 dark:to-yellow-950/55',
      ringClass: 'ring-orange-400/55 dark:ring-orange-300/40',
    };
  }
  if (key.includes('pineapple')) {
    return {
      emoji: '🍍',
      bgClass: 'from-yellow-200 to-lime-100 dark:from-yellow-900/65 dark:to-lime-950/55',
      ringClass: 'ring-yellow-400/55 dark:ring-yellow-300/40',
    };
  }
  if (key.includes('cashew')) {
    return {
      emoji: '🌰',
      bgClass: 'from-amber-200 to-stone-100 dark:from-amber-950/65 dark:to-stone-900/55',
      ringClass: 'ring-amber-400/45 dark:ring-amber-300/35',
    };
  }
  if (key.includes('marigold') || key.includes('jasmine') || key.includes('floriculture')) {
    return {
      emoji: '🌼',
      bgClass: 'from-orange-200 to-yellow-100 dark:from-orange-950/65 dark:to-yellow-950/55',
      ringClass: 'ring-orange-400/50 dark:ring-orange-300/35',
    };
  }
  if (key.includes('aloe') || key.includes('ashwagandha') || key.includes('lemongrass') || key.includes('mint')) {
    return {
      emoji: '🪴',
      bgClass: 'from-teal-200 to-emerald-100 dark:from-teal-950/70 dark:to-emerald-950/55',
      ringClass: 'ring-teal-400/50 dark:ring-teal-300/35',
    };
  }
  if (key.includes('goat') || key.includes('sheep')) {
    return {
      emoji: '🐐',
      bgClass: 'from-stone-200 to-emerald-100 dark:from-stone-800/70 dark:to-emerald-950/55',
      ringClass: 'ring-stone-400/45 dark:ring-emerald-300/30',
    };
  }
  if (key.includes('fish') || key.includes('aquaculture')) {
    return {
      emoji: '🐟',
      bgClass: 'from-sky-200 to-cyan-100 dark:from-sky-950/70 dark:to-cyan-950/55',
      ringClass: 'ring-sky-400/50 dark:ring-cyan-300/35',
    };
  }
  if (key.includes('shrimp') || key.includes('biofloc')) {
    return {
      emoji: '🦐',
      bgClass: 'from-cyan-200 to-orange-100 dark:from-cyan-950/70 dark:to-orange-950/55',
      ringClass: 'ring-cyan-400/50 dark:ring-orange-300/35',
    };
  }
  if (key.includes('silk') || key.includes('sericulture')) {
    return {
      emoji: '🦋',
      bgClass: 'from-indigo-200 to-amber-100 dark:from-indigo-950/70 dark:to-amber-950/55',
      ringClass: 'ring-indigo-400/45 dark:ring-amber-300/35',
    };
  }
  if (key.includes('spirulina')) {
    return {
      emoji: '🧪',
      bgClass: 'from-teal-200 to-emerald-100 dark:from-teal-950/70 dark:to-emerald-950/55',
      ringClass: 'ring-teal-400/50 dark:ring-emerald-300/35',
    };
  }
  if (key.includes('solar') || key.includes('dryer')) {
    return {
      emoji: '☀️',
      bgClass: 'from-amber-200 to-yellow-100 dark:from-amber-900/70 dark:to-yellow-950/55',
      ringClass: 'ring-amber-400/55 dark:ring-yellow-300/40',
    };
  }
  if (key.includes('nursery') || key.includes('sapling')) {
    return {
      emoji: '🌱',
      bgClass: 'from-lime-200 to-emerald-100 dark:from-lime-950/70 dark:to-emerald-950/55',
      ringClass: 'ring-lime-400/50 dark:ring-emerald-300/35',
    };
  }
  return {
    emoji: '🌱',
    bgClass: 'from-emerald-200 to-teal-100 dark:from-emerald-950/70 dark:to-teal-950/60',
    ringClass: 'ring-emerald-400/45 dark:ring-emerald-400/35',
  };
}

interface CropAvatarProps {
  name: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function CropAvatar({ name, size = 'md', className = '' }: CropAvatarProps) {
  const visual = resolveCropVisual(name);

  const dims =
    size === 'sm'
      ? 'h-8 w-8 rounded-xl text-base'
      : size === 'lg'
        ? 'h-14 w-14 rounded-2xl text-2xl'
        : 'h-11 w-11 rounded-2xl text-xl';

  if (visual.photo) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden bg-gradient-to-br shadow-md ring-2 ${visual.bgClass} ${visual.ringClass} ${dims} ${className}`}
      >
        <img
          src={visual.photo}
          alt={name}
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-tr from-black/10 via-transparent to-white/25"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center bg-gradient-to-br shadow-md ring-2 ${visual.bgClass} ${visual.ringClass} ${dims} ${className}`}
      role="img"
      aria-label={name}
    >
      <span className="select-none drop-shadow-sm">{visual.emoji}</span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] bg-gradient-to-tr from-transparent via-white/10 to-white/35"
      />
    </div>
  );
}

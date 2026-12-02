
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, SafeAreaView, ScrollView, TouchableOpacity, Image, Animated, Easing, Pressable,
  StatusBar, StyleSheet, Alert, TextInput, Switch, Platform, Linking
} from 'react-native';
import Slider from '@react-native-community/slider';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { Asset } from 'expo-asset';
import { useFonts, NotoSerifEthiopic_400Regular, NotoSerifEthiopic_700Bold } from '@expo-google-fonts/noto-serif-ethiopic';
import { BUNDLED_AUDIO } from './audioAssets';

const SECTIONS = [
  ['01_Fikare','ፍቃሬ'],['02_Adihineni','አድኅነኒ'],['03_Amlakiye','አምላኪየ'],
  ['04_Bitsuan','ብፁዓን'],['05_Kemeyafekir','ከመ ያፈቅር'],['06_Lemnt_Yizehar','ለምንት ይዜኀር'],
  ['07_Akonu','አኮኑ'],['08_Egzio_Kuneneke','እግዚኦ ኩነኔከ'],['09_Egziabher_Kome','እግዚአብሔር ቆመ'],
  ['10_Yiheys','ይኄይስ'],['11_Simani','ስማዓኒ'],['12_Bitsue_Biesi','ብፁዕ ብእሲ'],
  ['13_Tefesahiku','ተፈሣሕኩ'],['14_Tezekero','ተዘከሮ'],['15_Kalye','ቃልየ'],
  ['16_Mehalye_Selomon','መሃልየ ሰሎሞን'],['17_Nebiyat','ነቢያት']
];
const DAYS = [
  ['mon','ዘሰኑይ',['01_Fikare','02_Adihineni','03_Amlakiye']],
  ['tue','ዘሠሉስ',['04_Bitsuan','05_Kemeyafekir','06_Lemnt_Yizehar']],
  ['wed','ዘረቡዕ',['07_Akonu','08_Egzio_Kuneneke']],
  ['thu','ዘሐሙስ',['09_Egziabher_Kome','10_Yiheys','11_Simani']],
  ['fri','ዘዓርብ',['12_Bitsue_Biesi','13_Tefesahiku']],
  ['sat','ዘቀዳሚት',['14_Tezekero','15_Kalye']],
  ['sun','ዘሰንበተ ክርስቲያን',['16_Mehalye_Selomon','17_Nebiyat']]
];
const makeFiles = (id) => {
  const n = Number(id.slice(0,2));
  if (n===1) return Array.from({length:10},(_,i)=>`${i+1}.mp3`);
  if (n>=2 && n<=11) return Array.from({length:10},(_,i)=>`${(n-1)*10+i+1}.mp3`);
  if (n===12) return [...Array.from({length:7},(_,i)=>`${111+i}.mp3`),'118.mp3',...Array.from({length:22},(_,i)=>`118.1(${i+1}).mp3`),'119.mp3','120.mp3'];
  if (n===13) return Array.from({length:10},(_,i)=>`${121+i}.mp3`);
  if (n===14) return Array.from({length:10},(_,i)=>`${131+i}.mp3`);
  if (n===15) return Array.from({length:10},(_,i)=>`${141+i}.mp3`);
  if (n===16) return Array.from({length:5},(_,i)=>`${i+1}.mp3`);
  return ['1.0.mp3',...Array.from({length:15},(_,i)=>`${i+1}.mp3`)];
};
const GEEZ_ONES = ['', '፩', '፪', '፫', '፬', '፭', '፮', '፯', '፰', '፱'];
const GEEZ_TENS = ['', '፲', '፳', '፴', '፵', '፶', '፷', '፸', '፹', '፺'];
const toGeez = (n) => {
  if (!Number.isInteger(n) || n <= 0) return String(n);
  if (n >= 10000) {
    const hi = Math.floor(n / 10000);
    const lo = n % 10000;
    return (hi === 1 ? '' : toGeez(hi)) + '፼' + (lo ? toGeez(lo) : '');
  }
  if (n >= 100) {
    const h = Math.floor(n / 100);
    const r = n % 100;
    return (h === 1 ? '' : toGeez(h)) + '፻' + (r ? toGeez(r) : '');
  }
  return GEEZ_TENS[Math.floor(n / 10)] + GEEZ_ONES[n % 10];
};
const formatTrackTitle = (name) => 'መዝሙር ' + name.replace(/\.mp3$/i, '').replace(/\d+/g, (m) => toGeez(Number(m)));
const makeTrack = (section, name) => ({ id: section + '/' + name, name, section, title: formatTrackTitle(name) });
const formatSectionRange = (id) => {
  const files = makeFiles(id);
  return `${formatTrackTitle(files[0])} እስከ ${formatTrackTitle(files[files.length - 1])}`;
};

const palette = {
  light:{bg:'#F6F3EC',surface:'#FFFEFA',card:'#FFFFFF',text:'#20352C',muted:'#7D857D',line:'#E7E1D5',green:'#244D3B',gold:'#B58A45',soft:'#EAE5D8'},
  dark:{bg:'#101A16',surface:'#192720',card:'#203129',text:'#F2EBDD',muted:'#A7B0A7',line:'#304238',green:'#B7D0B8',gold:'#D6B46E',soft:'#293A30'}
};

function IconButton({name,onPress,color,size=22}) {
  return <TouchableOpacity onPress={onPress} style={styles.iconButton}><Ionicons name={name} size={size} color={color}/></TouchableOpacity>;
}
function App() {
  const [fontsLoaded] = useFonts({NotoSerifEthiopic_400Regular,NotoSerifEthiopic_700Bold});
  const [themeMode,setThemeMode] = useState('light');
  const [fontSize,setFontSize] = useState(17);
  const [screen,setScreen] = useState('welcome');
  const [onboardingStep,setOnboardingStep] = useState(0);
  const [dayId,setDayId] = useState(DAYS[0][0]);
  const [section,setSection] = useState(SECTIONS[0][0]);
  const [query,setQuery] = useState('');
  const [favorites,setFavorites] = useState([]);
  const [current,setCurrent] = useState(null);
  const [volume,setVolume] = useState(1);
  const [drawerVisible,setDrawerVisible] = useState(false);
  const [showMiniVolume,setShowMiniVolume] = useState(false);
  const drawerAnim = useRef(new Animated.Value(0)).current;
  const miniAnim = useRef(new Animated.Value(0)).current;
  const player = useAudioPlayer(null);
  const status = useAudioPlayerStatus(player);
  const c = palette[themeMode];

  useEffect(()=>{
    (async()=>{
      try {
        const saved = await AsyncStorage.getItem('mezmure-settings');
        if(saved){const v=JSON.parse(saved);setThemeMode(v.theme||'light');setFontSize(v.fontSize||17);setFavorites(v.favorites||[]);}
      } catch(e){}
      try { await setAudioModeAsync({playsInSilentMode:true,shouldPlayInBackground:true,interruptionMode:'doNotMix'}); } catch(e){}
    })();
  },[]);
  useEffect(()=>{AsyncStorage.setItem('mezmure-settings',JSON.stringify({theme:themeMode,fontSize,favorites})).catch(()=>{});},[themeMode,fontSize,favorites]);
  const dayInfo = DAYS.find(d=>d[0]===dayId)||DAYS[0];
  const daySections = useMemo(()=>dayInfo[2].map(id=>SECTIONS.find(s=>s[0]===id)).filter(Boolean),[dayInfo]);
  const sectionInfo = SECTIONS.find(x=>x[0]===section)||SECTIONS[0];
  const tracks = useMemo(()=>makeFiles(section).map(name=>makeTrack(section,name)),[section]);
  const getTrackSource = (id) => BUNDLED_AUDIO[id];
  const activeColor = c.green;

  const startTrack = async (track) => {
    const source = getTrackSource(track.id);
    if(!source){Alert.alert('ፋይሉ አልተገኘም','የድምጽ ፋይሉ አልተገኘም።');return;}
    try {
      setCurrent(track);
      player.replace(source);
      player.volume = volume;
      player.play();
      setScreen('player');
    } catch(e){Alert.alert('Playback error','የድምጽ ፋይሉን መክፈት አልተቻለም።');}
  };
  const playAdjacent = (direction) => {
    if(!current) return;
    const list=makeFiles(current.section).map(name=>makeTrack(current.section,name));
    const i=list.findIndex(t=>t.id===current.id);
    const next=list[i+direction];
    if(next) startTrack(next);
  };
  const toggleFavorite = (id) => setFavorites(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);
  const stopTrack = () => {
    try { player.pause(); player.seekTo(0); } catch(e){}
    setShowMiniVolume(false);
    setCurrent(null);
  };
  const showMini = Boolean(current) && screen !== 'player' && screen !== 'welcome';
  useEffect(()=>{
    Animated.timing(miniAnim,{toValue:showMini?1:0,duration:260,easing:showMini?Easing.out(Easing.cubic):Easing.in(Easing.cubic),useNativeDriver:true}).start();
  },[showMini]);
  const shareTrack = async () => {
    if(!current) return;
    const source=getTrackSource(current.id);
    if(source && await Sharing.isAvailableAsync()){
      let uri=typeof source==='string'?source:null;
      if(!uri){
        const asset=Asset.fromModule(source);
        await asset.downloadAsync();
        uri=asset.localUri||asset.uri;
      }
      if(uri){await Sharing.shareAsync(uri,{mimeType:'audio/mpeg',dialogTitle:'መዝሙረ ዳዊት'});return;}
    }
    Share.share({message:`መዝሙረ ዳዊት - ${current.name}`});
  };
  const fmt=(s)=>{if(!Number.isFinite(s))return '0:00';const m=Math.floor(s/60);return `${m}:${String(Math.floor(s%60)).padStart(2,'0')}`;};
  const openWebsite = () => Linking.openURL('https://eathebook.org').catch(()=>{});
  const textStyle={fontFamily:'NotoSerifEthiopic_400Regular',color:c.text,fontSize};
  const titleStyle={fontFamily:'NotoSerifEthiopic_700Bold',color:c.text};
  if(!fontsLoaded) return <View style={[styles.loading,{backgroundColor:c.bg}]}><Image source={require('./assets/images/icon.png')} style={{width:100,height:100}}/><Text style={{color:c.text,marginTop:16}}>በመጫን ላይ...</Text></View>;

  const openDrawer = () => {
    setDrawerVisible(true);
    drawerAnim.setValue(0);
    Animated.timing(drawerAnim,{toValue:1,duration:260,easing:Easing.out(Easing.cubic),useNativeDriver:true}).start();
  };
  const closeDrawer = (nextScreen) => {
    Animated.timing(drawerAnim,{toValue:0,duration:220,easing:Easing.in(Easing.cubic),useNativeDriver:true}).start(({finished})=>{
      if(finished){
        setDrawerVisible(false);
        if(nextScreen) setScreen(nextScreen);
      }
    });
  };
  const Header=({title,back=true,onBack})=><View style={styles.header}>
    {back?<IconButton name="arrow-back" color={c.text} onPress={onBack||(()=>setScreen('home'))}/>:<Image source={require('./assets/images/icon.png')} style={{width:42,height:42,borderRadius:14}}/>}
    <Text style={[titleStyle,{fontSize:20,flex:1,marginLeft:10}]}>{title}</Text>
    <IconButton name="menu" size={26} color={c.text} onPress={openDrawer}/>
  </View>;

  const TrackRow=({track})=><TouchableOpacity onPress={()=>startTrack(track)} style={[styles.trackRow,{backgroundColor:c.card,borderColor:c.line}]}>
    <View style={[styles.trackNum,{backgroundColor:c.soft}]}><Ionicons name="musical-note" color={c.gold} size={18}/></View>
    <View style={{flex:1}}>
      <Text style={[titleStyle,{fontSize:fontSize}]}>{track.title}</Text>
    </View>
    <IconButton name={favorites.includes(track.id)?'heart':'heart-outline'} color={favorites.includes(track.id)?'#C56A62':c.muted} onPress={()=>toggleFavorite(track.id)}/>
    <Ionicons name={getTrackSource(track.id)?'play-circle':'download-outline'} size={25} color={c.green}/>
  </TouchableOpacity>;

  return <SafeAreaView style={[styles.safe,{backgroundColor:c.bg}]}>
    <StatusBar barStyle={themeMode==='dark'?'light-content':'dark-content'} backgroundColor={c.bg}/>
    {screen==='welcome' ? <View style={[styles.welcome,{backgroundColor:c.bg}]}>
      <Image source={require('./assets/images/icon.png')} style={{width:132,height:132,borderRadius:34}}/>
      <Text style={[titleStyle,{fontSize:30,marginTop:24}]}>መዝሙረ ዳዊት</Text>
      <Text style={[textStyle,{color:c.muted,marginTop:8}]}>የቅዱስ ዳዊት መዝሙሮች</Text>
      <View style={{height:1,width:80,backgroundColor:c.gold,marginVertical:24}}/>
      <Text style={[titleStyle,{fontSize:21,marginBottom:10}]}>
        {['በልሳነ ግዕዝ','ለአጠቃቀም ምቹ','ያለ Internet ያዳምጡ'][onboardingStep]}
      </Text>
      <Text style={[textStyle,{textAlign:'center',lineHeight:30,paddingHorizontal:30,color:c.muted}]}>
        {[
          'የ፯ቱ ዕለታት መዝሙሮች ያካተተ',
          'በቀላሉ የተደራጀ ስለሆነ በቀላል እና በፍጥነት መጠቀም ይችላሉ',
          'በሁሉም ቦታ ያለ ዳታ/ኢንተርኔት የሚሰራ መተግበሪያ'
        ][onboardingStep]}
      </Text>
      <View style={{flexDirection:'row',gap:8,marginTop:28}}>
        {[0,1,2].map(i=><View key={i} style={{width:i===onboardingStep?24:7,height:7,borderRadius:5,backgroundColor:i===onboardingStep?c.gold:c.line}}/>)}
      </View>
      <TouchableOpacity style={[styles.primary,{backgroundColor:c.green,marginTop:30,width:'85%'}]} onPress={()=>onboardingStep<2?setOnboardingStep(onboardingStep+1):setScreen('home')}>
        <Text style={{fontFamily:'NotoSerifEthiopic_700Bold',color:'#fff',fontSize:17}}>{onboardingStep<2?'ቀጥል':'ጀምር'}</Text><Ionicons name="arrow-forward" color="#fff" size={19}/>
      </TouchableOpacity>
      <TouchableOpacity onPress={()=>setScreen('home')} style={{padding:14,marginTop:6}}>
        <Text style={{fontFamily:'NotoSerifEthiopic_400Regular',color:c.muted}}>ዝለል</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={openWebsite} style={{marginTop:12,padding:4}}>
        <Text style={{color:c.muted,fontSize:10}}>
          get from <Text style={{color:c.gold,textDecorationLine:'underline'}}>https://eathebook.org</Text>
        </Text>
      </TouchableOpacity>
    </View> : null}

    {screen==='home' ? <>
      <Header title="መዝሙረ ዳዊት" back={false}/>
      <ScrollView contentContainerStyle={{padding:18,paddingBottom:110}}>
        <View style={[styles.hero,{backgroundColor:'#10251F'}]}>
          <Image source={require('./assets/images/main.png')} style={styles.fullImage} resizeMode="cover"/>
        </View>
        <View style={styles.sectionHeading}><Text style={[titleStyle,{fontSize:20}]}>ዕለታት</Text></View>
        {DAYS.map((d,i)=><TouchableOpacity key={d[0]} onPress={()=>{setDayId(d[0]);setScreen('day');}} style={[styles.sectionCard,{backgroundColor:c.card,borderColor:c.line}]}>
          <View style={[styles.sectionBadge,{backgroundColor:c.soft}]}><Text style={{fontFamily:'NotoSerifEthiopic_700Bold',color:c.gold,fontSize:16}}>{toGeez(i+1)}</Text></View>
          <View style={{flex:1}}><Text style={[titleStyle,{fontSize:fontSize+1}]}>{d[1]}</Text><Text style={{fontFamily:'NotoSerifEthiopic_400Regular',fontSize:12,color:c.muted,marginTop:3}}>{d[2].map(id=>SECTIONS.find(s=>s[0]===id)?.[1]).join(' ፣ ')}</Text></View>
          <Ionicons name="chevron-forward" color={c.muted} size={20}/>
        </TouchableOpacity>)}
      </ScrollView>
    </>:null}

    {screen==='day'?<>
      <Header title={dayInfo[1]} onBack={()=>setScreen('home')}/>
      <ScrollView contentContainerStyle={{padding:18,paddingBottom:110}}>
        {daySections.map((s,i)=><TouchableOpacity key={s[0]} onPress={()=>{setSection(s[0]);setScreen('section');}} style={[styles.sectionCard,{backgroundColor:c.card,borderColor:c.line}]}>
          <View style={[styles.sectionBadge,{backgroundColor:c.soft}]}><Text style={{fontFamily:'NotoSerifEthiopic_700Bold',color:c.gold,fontSize:16}}>{toGeez(i+1)}</Text></View>
          <View style={{flex:1}}><Text style={[titleStyle,{fontSize:fontSize+1}]}>{s[1]}</Text><Text style={{fontFamily:'NotoSerifEthiopic_400Regular',fontSize:12,color:c.muted,marginTop:3}}>{formatSectionRange(s[0])}</Text></View>
          <Ionicons name="chevron-forward" color={c.muted} size={20}/>
        </TouchableOpacity>)}
      </ScrollView>
    </>:null}

    {screen==='section'?<>
      <Header title={sectionInfo[1]} onBack={()=>setScreen('day')}/>
      <ScrollView contentContainerStyle={{padding:18,paddingBottom:100}}>
        {tracks.map(t=><TrackRow key={t.id} track={t}/>)}
      </ScrollView>
    </>:null}

    {screen==='player'?<>
      <Header title={current ? `${SECTIONS.find(s=>s[0]===current.section)?.[1]||''}>${current.title}` : 'መዝሙረ ዳዊት'} onBack={()=>setScreen(current?.section?'section':'home')}/>
      <ScrollView contentContainerStyle={[styles.playerBody,{paddingBottom:28}]}>
        <View style={[styles.album,{backgroundColor:'#10251F'}]}>
          <Image source={require('./assets/images/each.png')} style={styles.fullImage} resizeMode="cover"/>
        </View>
        <Text style={[titleStyle,{fontSize:24,marginTop:30}]}>{current?.title||'ድምጽ ይምረጡ'}</Text>
        <View style={{width:'100%',marginTop:28}}>
          <Slider minimumValue={0} maximumValue={Math.max(status.duration||1,1)} value={Math.min(status.currentTime||0,status.duration||1)} onSlidingComplete={v=>player.seekTo(v)} minimumTrackTintColor={c.gold} maximumTrackTintColor={c.line} thumbTintColor={c.green}/>
          <View style={{flexDirection:'row',justifyContent:'space-between'}}><Text style={{color:c.muted}}>{fmt(status.currentTime)}</Text><Text style={{color:c.muted}}>{fmt(status.duration)}</Text></View>
        </View>
        <View style={styles.controls}>
          <IconButton name="play-skip-back" color={c.text} size={28} onPress={()=>playAdjacent(-1)}/>
          <TouchableOpacity onPress={()=>status.playing?player.pause():player.play()} style={[styles.playButton,{backgroundColor:c.green}]}>
            <Ionicons name={status.playing?'pause':'play'} size={32} color="#fff"/>
          </TouchableOpacity>
          <IconButton name="play-skip-forward" color={c.text} size={28} onPress={()=>playAdjacent(1)}/>
        </View>
        <View style={styles.playerExtras}>
          <IconButton name={current&&favorites.includes(current.id)?'heart':'heart-outline'} color="#C56A62" onPress={()=>current&&toggleFavorite(current.id)}/>
          <View style={{flexDirection:'row',alignItems:'center',flex:1,marginHorizontal:12}}>
            <Ionicons name="volume-low" size={18} color={c.muted}/>
            <Slider style={{flex:1}} minimumValue={0} maximumValue={1} value={volume} onValueChange={v=>{setVolume(v);player.volume=v;}} minimumTrackTintColor={c.gold} maximumTrackTintColor={c.line}/>
            <Ionicons name="volume-high" size={18} color={c.muted}/>
          </View>
          <IconButton name="share-social-outline" color={c.text} onPress={shareTrack}/>
        </View>
      </ScrollView>
    </>:null}

    {screen==='favorites'?<>
      <Header title="የወደድኳቸው"/>
      <ScrollView contentContainerStyle={{padding:18,paddingBottom:110}}>
        {favorites.length===0?<Text style={[textStyle,{color:c.muted,textAlign:'center',marginTop:60}]}>ገና Favorite ያደረግከው ድምጽ የለም።</Text>:favorites.map(id=>{const [sid,name]=id.split('/');return <TrackRow key={id} track={makeTrack(sid,name)}/>;})}
      </ScrollView>
    </>:null}

    {current && screen!=='welcome' ? <Animated.View pointerEvents={showMini?'auto':'none'} style={[styles.miniPlayer,{opacity:miniAnim,transform:[{translateY:miniAnim.interpolate({inputRange:[0,1],outputRange:[130,0]})}]}]}>
      <Image source={require('./assets/images/each.png')} style={StyleSheet.absoluteFillObject} resizeMode="cover"/>
      <View style={styles.miniOverlay}>
        <View style={styles.miniRow}>
          <View style={styles.miniLeft}>
            <TouchableOpacity onPress={()=>status.playing?player.pause():player.play()} style={styles.miniPlayBtn}>
              <Ionicons name={status.playing?'pause':'play'} size={20} color="#fff"/>
            </TouchableOpacity>
            <TouchableOpacity onPress={stopTrack} style={styles.miniIconBtn}>
              <Ionicons name="stop" size={18} color="#F7EBD0"/>
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={()=>setScreen('player')} style={styles.miniRightTitle}>
            <Text numberOfLines={1} style={{fontFamily:'NotoSerifEthiopic_700Bold',color:'#F7EBD0',fontSize:14,textAlign:'right'}}>{current.title}</Text>
          </TouchableOpacity>
          <View style={styles.miniRightActions}>
            <TouchableOpacity onPress={()=>toggleFavorite(current.id)} style={styles.miniIconBtn}>
              <Ionicons name={favorites.includes(current.id)?'heart':'heart-outline'} size={19} color={favorites.includes(current.id)?'#FF8A80':'#F7EBD0'}/>
            </TouchableOpacity>
            <TouchableOpacity onPress={()=>setShowMiniVolume(v=>!v)} style={styles.miniIconBtn}>
              <Ionicons name={volume===0?'volume-mute':'volume-high'} size={19} color={showMiniVolume?c.gold:'#F7EBD0'}/>
            </TouchableOpacity>
            <TouchableOpacity onPress={shareTrack} style={styles.miniIconBtn}>
              <Ionicons name="share-social-outline" size={19} color="#F7EBD0"/>
            </TouchableOpacity>
          </View>
        </View>
        {showMiniVolume ? <View style={styles.miniVolumeRow}>
          <Ionicons name="volume-low" size={16} color="#D8E1D6"/>
          <Slider style={{flex:1,marginHorizontal:6}} minimumValue={0} maximumValue={1} value={volume} onValueChange={v=>{setVolume(v);player.volume=v;}} minimumTrackTintColor={c.gold} maximumTrackTintColor="rgba(255,255,255,0.3)" thumbTintColor="#F7EBD0"/>
          <Ionicons name="volume-high" size={16} color="#D8E1D6"/>
        </View> : null}
      </View>
    </Animated.View> : null}

    {drawerVisible ? <View style={styles.drawerRoot} pointerEvents="box-none">
      <Animated.View style={[styles.drawerBackdrop,{opacity:drawerAnim}]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={()=>closeDrawer()}/>
      </Animated.View>
      <Animated.View style={[styles.drawerPanel,{backgroundColor:c.surface,borderColor:c.line,transform:[{translateX:drawerAnim.interpolate({inputRange:[0,1],outputRange:[340,0]})}]}]}>
        <View style={[styles.drawerHeader,{borderColor:c.line}]}>
          <Image source={require('./assets/images/icon.png')} style={{width:38,height:38,borderRadius:12}}/>
          <Text style={[titleStyle,{fontSize:18,flex:1,marginLeft:10}]}>መዝሙረ ዳዊት</Text>
          <IconButton name="close" color={c.text} onPress={()=>closeDrawer()}/>
        </View>
        <ScrollView contentContainerStyle={{padding:16,paddingBottom:28}}>
          <TouchableOpacity onPress={()=>closeDrawer('home')} style={[styles.drawerItem,{backgroundColor:screen==='home'?c.soft:c.card,borderColor:screen==='home'?c.gold:c.line}]}>
            <Ionicons name="home-outline" size={20} color={screen==='home'?c.gold:c.green}/>
            <Text style={[titleStyle,{fontSize:16,marginLeft:12}]}>መነሻ</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={()=>closeDrawer('favorites')} style={[styles.drawerItem,{backgroundColor:screen==='favorites'?c.soft:c.card,borderColor:screen==='favorites'?c.gold:c.line}]}>
            <Ionicons name="heart-outline" size={20} color={screen==='favorites'?c.gold:'#C56A62'}/>
            <Text style={[titleStyle,{fontSize:16,marginLeft:12}]}>የወደድኳቸው</Text>
          </TouchableOpacity>

          <View style={[styles.drawerCard,{backgroundColor:c.card,borderColor:c.line}]}>
            <Text style={[titleStyle,{fontSize:16}]}>የመልክ ሁኔታ</Text>
            <View style={styles.settingRow}>
              <Text style={[textStyle,{fontSize:15}]}>Dark Mode</Text>
              <Switch value={themeMode==='dark'} onValueChange={v=>setThemeMode(v?'dark':'light')} trackColor={{true:c.gold,false:c.line}}/>
            </View>
          </View>

          <View style={[styles.drawerCard,{backgroundColor:c.card,borderColor:c.line}]}>
            <Text style={[titleStyle,{fontSize:16}]}>የፊደላት መጠን</Text>
            <Text style={{color:c.muted,marginTop:8,fontSize:12}}>አሁን ያለው፦ {fontSize}</Text>
            <Slider minimumValue={13} maximumValue={25} step={1} value={fontSize} onValueChange={setFontSize} minimumTrackTintColor={c.gold} maximumTrackTintColor={c.line}/>
            <Text style={[textStyle,{fontSize}]}>ይህ የአማርኛ ጽሑፍ ናሙና ነው።</Text>
          </View>

          <View style={[styles.drawerCard,{backgroundColor:c.card,borderColor:c.line}]}>
            <Text style={[titleStyle,{fontSize:16}]}>ስለ</Text>
            <Text style={{fontFamily:'NotoSerifEthiopic_400Regular',color:c.muted,fontSize:13,lineHeight:22,marginTop:6}}>
              ያለ internet የሚሰራ እና የድምጽ ፋይሎችን ከ <Text onPress={openWebsite} style={{color:c.gold,textDecorationLine:'underline'}}>https://eathebook.org</Text> የተወሰደ እና ለአጠቃቀም እንዲመች ታስቦ የተሰራ መተግበሪያ ነው።
            </Text>
          </View>

          <View style={[styles.drawerCard,{backgroundColor:c.card,borderColor:c.line}]}>
            <Text style={[titleStyle,{fontSize:16}]}>ስለ አልሚው</Text>
            <Text style={{fontFamily:'NotoSerifEthiopic_400Regular',color:c.text,fontSize:14,marginTop:6}}>ዲ/ን ኢዮብ በጋሻው</Text>
          </View>
        </ScrollView>
      </Animated.View>
    </View> : null}
  </SafeAreaView>;
}
const styles=StyleSheet.create({
 safe:{flex:1},loading:{flex:1,alignItems:'center',justifyContent:'center'},welcome:{flex:1,alignItems:'center',justifyContent:'center',padding:24},
 header:{height:62,flexDirection:'row',alignItems:'center',paddingHorizontal:16,borderBottomWidth:StyleSheet.hairlineWidth,borderColor:'#8882'},
 iconButton:{padding:9,alignItems:'center',justifyContent:'center'},
 primary:{height:54,borderRadius:17,paddingHorizontal:22,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:10},
 outlineButton:{height:52,borderWidth:1.2,borderRadius:15,flexDirection:'row',alignItems:'center',justifyContent:'center',gap:9,marginTop:20},
 fullImage:{width:'100%',height:'100%'},
 hero:{width:'100%',aspectRatio:1672/941,borderRadius:26,overflow:'hidden',marginBottom:24},
 heroOverlay:{...StyleSheet.absoluteFillObject,justifyContent:'space-between',padding:18,backgroundColor:'rgba(16,37,31,0.42)'},
 heroBottom:{flexDirection:'row',justifyContent:'space-between',alignItems:'flex-end'},
 heroImage:{width:112,height:100,borderRadius:18,borderWidth:2,borderColor:'#D7C18A'},
 sectionHeading:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:12},
 sectionCard:{minHeight:68,borderRadius:17,borderWidth:1,marginBottom:10,paddingHorizontal:14,flexDirection:'row',alignItems:'center',gap:13},
 sectionBadge:{width:42,height:42,borderRadius:14,alignItems:'center',justifyContent:'center'},
 sectionIntro:{padding:18,borderRadius:20,marginBottom:16},
 trackRow:{minHeight:68,borderRadius:15,borderWidth:1,marginBottom:9,paddingHorizontal:10,flexDirection:'row',alignItems:'center',gap:9},
 trackNum:{width:38,height:38,borderRadius:13,alignItems:'center',justifyContent:'center'},
 playerBody:{alignItems:'center',paddingHorizontal:26,paddingTop:20},
 album:{width:'100%',aspectRatio:1672/941,borderRadius:28,overflow:'hidden'},
 albumOverlay:{...StyleSheet.absoluteFillObject,justifyContent:'center',alignItems:'flex-end',padding:16,backgroundColor:'rgba(16,37,31,0.18)'},
 albumRightBadge:{backgroundColor:'rgba(16,37,31,0.72)',paddingHorizontal:14,paddingVertical:10,borderRadius:14,borderWidth:1,borderColor:'rgba(215,193,138,0.65)',maxWidth:'85%'},
 controls:{flexDirection:'row',alignItems:'center',justifyContent:'space-evenly',width:'100%',marginTop:24},
 playButton:{width:72,height:72,borderRadius:36,alignItems:'center',justifyContent:'center'},
 playerExtras:{flexDirection:'row',alignItems:'center',width:'100%',marginTop:24},
 settingCard:{padding:18,borderRadius:18,borderWidth:1,marginBottom:14},
 settingRow:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginTop:10},
 drawerRoot:{...StyleSheet.absoluteFillObject,zIndex:50,flexDirection:'row',justifyContent:'flex-end'},
 drawerBackdrop:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(0,0,0,0.45)'},
 drawerPanel:{width:310,maxWidth:'84%',height:'100%',borderLeftWidth:1,elevation:12,shadowColor:'#000',shadowOpacity:0.25,shadowRadius:12},
 drawerHeader:{height:62,flexDirection:'row',alignItems:'center',paddingHorizontal:16,borderBottomWidth:StyleSheet.hairlineWidth},
 drawerItem:{flexDirection:'row',alignItems:'center',padding:14,borderRadius:15,borderWidth:1,marginBottom:10},
 drawerCard:{padding:14,borderRadius:16,borderWidth:1,marginBottom:12},
 miniPlayer:{position:'absolute',left:14,right:14,bottom:14,borderRadius:22,overflow:'hidden',borderWidth:1,borderColor:'rgba(215,193,138,0.6)',elevation:10,shadowColor:'#000',shadowOpacity:0.28,shadowRadius:10,zIndex:30},
 miniOverlay:{paddingHorizontal:12,paddingVertical:10,backgroundColor:'rgba(16,37,31,0.72)'},
 miniRow:{flexDirection:'row',alignItems:'center',gap:8},
 miniLeft:{flexDirection:'row',alignItems:'center',gap:4},
 miniPlayBtn:{width:38,height:38,borderRadius:19,backgroundColor:'#244D3B',alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'rgba(215,193,138,0.55)'},
 miniIconBtn:{padding:6,alignItems:'center',justifyContent:'center'},
 miniRightTitle:{flex:1,paddingHorizontal:4},
 miniRightActions:{flexDirection:'row',alignItems:'center',gap:2},
 miniVolumeRow:{flexDirection:'row',alignItems:'center',marginTop:6,paddingTop:6,borderTopWidth:StyleSheet.hairlineWidth,borderTopColor:'rgba(255,255,255,0.2)'}
});
export default App;

// Turns a name typed in English letters into Urdu.
// Known names come from the list; anything else is spelled out by sound.
(() => {
  const NAMES = {};
  // "name name = Urdu", one spelling per group. Add more names here.
  `haiqa=حائقہ;hamna=حمنہ;ahmed ahmad=احمد;ali=علی;aliyah aliya=عالیہ;alia=عالیہ;aisha ayesha aysha=عائشہ;amina aminah=آمنہ;amna=آمنہ;amir aamir=عامر;ameer=امیر;
anum=انعم;anam=انعم;ansa=انسہ;areeba ariba=عریبہ;arooj=عروج;asad=اسد;asim=عاصم;asma=اسماء;ayaan ayan=ایان;ayaz=ایاز;azhar=اظہر;bilal=بلال;bushra=بشریٰ;danish=دانش;daniyal=دانیال;dua=دعا;
eman iman=ایمان;fahad=فہد;faisal=فیصل;faiza=فائزہ;farah=فرح;farhan=فرحان;fatima fatimah=فاطمہ;fawad=فواد;fizza=فضہ;ghazal=غزل;habib=حبیب;habiba=حبیبہ;hadia hadiya=ہادیہ;hafsa hafsah=حفصہ;
hamid=حامد;hamza hamzah=حمزہ;hania haniya=ہانیہ;haris harris=حارث;haroon=ہارون;hassan hasan=حسن;hira=حرا;huda=ہدیٰ;humza=حمزہ;hussain hussein husain=حسین;ibrahim=ابراہیم;imran=عمران;iqra=اقرا;
irfan=عرفان;ismail=اسماعیل;jamal=جمال;javed=جاوید;javeria=جویریہ;kamran=کامران;kashif=کاشف;khadija khadijah=خدیجہ;khalid=خالد;khan=خان;laiba=لائبہ;laila layla leila=لیلیٰ;maham=ماہم;mahnoor=ماہ نور;
maria=ماریہ;maryam mariam=مریم;mehak=مہک;mehwish=مہوش;mina=مینا;minahil=مناہل;mohammad muhammad mohammed mohamed muhammed=محمد;momina=مومنہ;mustafa=مصطفیٰ;nadia=نادیہ;naima=نعیمہ;nida=ندا;nimra=نمرہ;noor nur=نور;
omar umar=عمر;omer=عمر;osama usama=اسامہ;osman usman uthman=عثمان;qasim=قاسم;rabia=رابعہ;rahim=رحیم;rashid=راشد;raza=رضا;rehman rahman=رحمان;rida=ردا;saad=سعد;sadia=سعدیہ;saima=صائمہ;saira=سائرہ;sajjad=سجاد;
salman=سلمان;sana=ثناء;sania=ثانیہ;sara sarah=سارہ;shahid=شاہد;shan=شان;shazia=شازیہ;sidra=سدرہ;sohail=سہیل;sumaya sumayya=سمیہ;syed=سید;syeda=سیدہ;taha=طہٰ;tahir=طاہر;tariq=طارق;tayyab=طیب;tayyaba=طیبہ;
uzma=عظمیٰ;waqar=وقار;yasir=یاسر;yasmin yasmeen jasmine jasmin=یاسمین;yousuf yusuf yousaf=یوسف;zahra zara=زہرا;zain zayn=زین;zainab zaynab=زینب;zeeshan=ذیشان;zoya=زویا;zubair=زبیر;
arjun=ارجن;ananya=اننیا;aditi=ادیتی;anika=انیکا;anjali=انجلی;deepika=دیپیکا;divya=دیویا;kavya=کاویا;kiran=کرن;meera mira=میرا;neha=نیہا;nikhil=نکھل;pooja=پوجا;pranav=پرنو;priya=پریا;rahul=راہل;raj=راج;ravi=روی;riya=ریا;rohan=روہن;shreya=شریا;simran=سمرن;tara=تارا;vikram=وکرم;
aaron=ہارون;adam=آدم;alex=ایلکس;alexander=الیگزینڈر;alexandra=الیگزینڈرا;alice=ایلس;amanda=امانڈا;amelia=امیلیا;amy=ایمی;andrea=اینڈریا;andrew=اینڈریو;angela=اینجلا;anna ana=اینا;anthony=انتھونی;ashley=ایشلے;austin=آسٹن;ava=ایوا;
ben=بین;benjamin=بنجامن;brandon=برینڈن;brian bryan=برائن;caleb=کیلب;cameron=کیمرون;carlos=کارلوس;caroline=کیرولائن;catherine katherine=کیتھرین;charles=چارلس;charlie=چارلی;charlotte=شارلٹ;chloe=کلوئی;chris=کرس;christina=کرسٹینا;christopher=کرسٹوفر;claire clare=کلیئر;claude=کلاڈ;connor=کونر;
dan=ڈین;daniel=ڈینیئل;david=ڈیوڈ;diana=ڈیانا;dylan=ڈیلن;edward=ایڈورڈ;elena=ایلینا;eli=ایلائی;elizabeth=الزبتھ;ella=ایلا;emily=ایملی;emma=ایما;eric erik=ایرک;ethan=ایتھن;eva=ایوا;evan=ایون;fiona=فیونا;gabriel=گیبریل;george=جارج;grace=گریس;hana hannah hanna=ہانا;harry=ہیری;helen=ہیلن;henry=ہنری;
ian=ایئن;isaac=آئزک;isabel=ازابیل;isabella=ازابیلا;jack=جیک;jackson=جیکسن;jacob=جیکب;james=جیمز;jane=جین;jason=جیسن;jennifer=جینیفر;jenny=جینی;jess=جیس;jessica=جیسیکا;jia=جیا;joe=جو;john jon=جان;jonathan=جوناتھن;jordan=جورڈن;joseph=جوزف;josh=جوش;joshua=جوشوا;julia=جولیا;julie=جولی;justin=جسٹن;
karen=کیرن;kate=کیٹ;katie=کیٹی;kelly=کیلی;kevin=کیون;kim=کم;kyle=کائل;laura=لورا;lauren=لورن;leah=لیا;lee=لی;leo=لیو;liam=لیام;lily=للی;linda=لنڈا;lisa=لیزا;logan=لوگن;lucas=لوکس;lucy=لوسی;luke=لیوک;
madison=میڈیسن;marcus=مارکس;margaret=مارگریٹ;mark=مارک;mary=میری;matt=میٹ;matthew=میتھیو;max=میکس;maya=مایا;megan=میگن;melissa=میلیسا;mia=میا;michael=مائیکل;michelle=مشیل;mike=مائیک;molly=مولی;natalie=نیٹلی;nathan=نیتھن;nicholas=نکولس;nick=نک;nicole=نکول;noah=نوح;nora=نورا;
oliver=اولیور;olivia=اولیویا;owen=اوون;patricia=پیٹریشیا;patrick=پیٹرک;paul=پال;peter=پیٹر;rachel=ریچل;rebecca=ربیکا;richard=رچرڈ;robert=رابرٹ;rose=روز;ryan=رائن;sam=سیم;samantha=سمانتھا;samuel=سیموئل;sean shawn=شان;sofia sophia=صوفیہ;sophie=صوفی;stephanie=اسٹیفنی;stephen steven=اسٹیون;steve=اسٹیو;susan=سوزن;
taylor=ٹیلر;thomas=تھامس;tim=ٹم;tina=ٹینا;tom=ٹام;tony=ٹونی;tyler=ٹائلر;vanessa=ونیسا;victor=وکٹر;victoria=وکٹوریہ;vincent=ونسنٹ;wendy=وینڈی;will=ول;william=ولیم;zach zack=زیک;zoe=زوئی;wei=وے;ming=منگ;chen=چن;wang=وانگ;li=لی;zhang=ژانگ;smith=اسمتھ;aaliyah=عالیہ;tanveer=تنویر;priyanka=پریانکا;sebastian=سیبسٹین;mateo=ماتیو;freya=فریا;gurpreet=گرپریت;xavier=زیویئر;phoebe=فیبی;scarlett=اسکارلٹ;stacy=اسٹیسی;kendall=کینڈل;beyonce=بیونسے;ivy=آئیوی;nguyen=نوین`
    .split(';').forEach((group) => {
      const [names, urdu] = group.trim().split('=');
      names.split(' ').forEach((n) => { NAMES[n] = urdu; });
    });

  const PAIRS = { tch: 'چ', sch: 'ش', sh: 'ش', ch: 'چ', kh: 'خ', gh: 'غ', ph: 'ف', th: 'تھ', dh: 'دھ', bh: 'بھ', jh: 'جھ', zh: 'ژ', ck: 'ک', qu: 'کو', wh: 'و' };
  const ONES = { b: 'ب', d: 'ڈ', f: 'ف', g: 'گ', h: 'ہ', j: 'ج', k: 'ک', l: 'ل', m: 'م', n: 'ن', p: 'پ', q: 'ق', r: 'ر', s: 'س', t: 'ٹ', v: 'و', w: 'و', x: 'کس', z: 'ز' };
  const SOFT = { d: 'د', t: 'ت' };
  const isVowel = (c) => 'aeiou'.includes(c);

  function vowel(v, first, last, open, soft) {
    if (first) return v === 'aa' ? 'آ' : /^a[iy]|^e[aeiy]/.test(v) ? 'ای' : /^(o|au|aw)/.test(v) ? 'او' : v === 'e' ? 'ای' : v === 'ia' ? 'ایا' : /^(eu|yu)/.test(v) ? 'یو' : 'ا';
    if (last) return ({ e: '', a: 'ا', i: 'ی', y: 'ی', ie: 'ی', ey: 'ی', ee: 'ی', ea: 'یا', ay: 'ے', ai: 'ے', ei: 'ے', ia: 'یا', ya: 'یا', ua: 'وا', io: 'یو', eo: 'یو', ue: 'و' })[v] ?? (/^a/.test(v) ? 'ا' : 'و');
    if (v === 'a') return open || soft ? 'ا' : 'ی';
    if (v === 'e') return 'ی';
    if (v === 'i' || v === 'y') return open ? 'ی' : '';
    if (v === 'u') return open || soft ? 'و' : '';
    if (/^(ia|ya|iya|aya)$/.test(v)) return 'یا';
    if (/^(io|eo|yo|iu|eu|ew)$/.test(v)) return 'یو';
    if (/^(ua|oa)$/.test(v)) return v === 'ua' ? 'وا' : 'و';
    if (v === 'aa') return 'ا';
    if (/^[aei]/.test(v)) return /^a[uw]/.test(v) ? 'و' : 'ی';
    return 'و';
  }

  function bySound(w, soft) {
    w = w.replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/ah$/, 'a').replace(/([^aeiou])\1+/g, '$1$1');
    let out = '';
    for (let i = 0; i < w.length;) {
      const rest = w.slice(i);
      const y = w[i] === 'y';
      if (y && isVowel(w[i + 1] || '') ) { if (!out.endsWith('ی')) out += 'ی'; i++; continue; }
      if (isVowel(w[i]) || y) {
        const v = rest.match(/^[aeiou]*(?:[yw](?![aeiou]))?/)[0] || 'y';
        const next = w.slice(i + v.length);
        const last = !next;
        // "er", "or" and "en" at the end of a name are barely said
        if (i && /^(er|en|on|el)$/.test(v + next)) out += '';
        else out += vowel(v, i === 0, last, /^[^aeiouy][aeiouy]/.test(next), soft);
        i += v.length;
        continue;
      }
      const pair = [3, 2].map((n) => rest.slice(0, n)).find((p) => PAIRS[p]);
      if (pair) { out += PAIRS[pair]; i += pair.length; continue; }
      const c = w[i];
      if (c === 'c') out += /[eiy]/.test(w[i + 1] || '') ? 'س' : 'ک';
      else if (c === 's' && i === 0 && /[tpkmn]/.test(w[1] || '')) out += 'اس'; // Urdu puts a vowel before "st", "sp"
      else out += (soft && SOFT[c]) || ONES[c] || '';
      i += w[i + 1] === c ? 2 : 1;
    }
    return out || 'ا';
  }

  const isUrdu = (s) => /[\u0600-\u06ff]/.test(s);

  // All the spellings to offer, best first
  window.spellInUrdu = (name) => {
    const words = name.trim().split(/[\s\-–]+/).filter(Boolean);
    const spell = (soft) => words.map((word) => {
      if (isUrdu(word)) return word;
      const w = word.normalize('NFD').toLowerCase().replace(/[^a-z]/g, '');
      return w && (NAMES[w] || bySound(w, soft));
    }).filter(Boolean).join(' ');
    return [...new Set([spell(false), spell(true)])].filter(Boolean);
  };

  // Each letter's name and sound
  const LETTERS = {};
  `ا alif=a;آ alif madd=long aa;ب be=b;پ pe=p;ت te=soft t;ٹ tay=hard t;ث say=s;ج jeem=j;چ che=ch;ح bari he=h;خ khe=kh, from the throat;د daal=soft d;ڈ daal=hard d;ذ zaal=z;ر re=r;ڑ rday=a flicked r;ز ze=z;ژ zhe=zh;س seen=s;ش sheen=sh;ص suad=s;ض zuad=z;ط toay=t;ظ zoay=z;ع ain=a, from the throat;غ ghain=gh;ف fe=f;ق qaaf=deep k;ک kaaf=k;گ gaaf=g;ل laam=l;م meem=m;ن noon=n;ں noon ghunna=n, through the nose;و vao=o, u or v;ہ choti he=h, or a soft a at the end;ھ do chashmi he=a puff of air;ء hamza=a small pause;ئ hamza=joins two vowels;ؤ vao hamza=o;ی choti ye=ee or y;ے bari ye=ay;ٰ khari zabar=long aa`
    .split(';').forEach((row) => {
      const [left, sound] = row.split('=');
      const space = left.indexOf(' ');
      LETTERS[left.slice(0, space)] = [left.slice(space + 1), sound];
    });
  window.urduLetters = (text) => [...text.normalize('NFC')].filter((c) => LETTERS[c]).map((c) => [c, ...LETTERS[c]]);
})();

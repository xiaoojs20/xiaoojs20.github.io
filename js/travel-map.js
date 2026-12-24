(() => {
  const app = document.querySelector('[data-travel-app]');
  if (!app) return;
  const zh = app.dataset.language === 'zh';
  const text = (cn, en) => zh ? cn : en;
  const data = JSON.parse(document.querySelector('#travel-data').textContent);
  const visits = Array.isArray(data.visits) ? data.visits.filter(v => v && v.latitude != null && v.longitude != null && v.latitude !== '' && v.longitude !== '' && Number.isFinite(Number(v.latitude)) && Number.isFinite(Number(v.longitude)) && Math.abs(Number(v.latitude)) <= 90 && Math.abs(Number(v.longitude)) <= 180) : [];
  const content = app.querySelector('[data-travel-content]');
  const reset = app.querySelector('[data-travel-reset]');
  const guideButton = app.querySelector('[data-guide-open]');
  const guide = document.getElementById('travel-guide');
  const guides = JSON.parse(document.getElementById('travel-guides').textContent);
  const lightbox = document.querySelector('[data-travel-lightbox]');
  const nameOf = v => (zh && v.nameZh) || v.name || '';
  const regionOf = v => (zh && v.regionZh) || v.region || '';
  const descOf = v => (zh && v.descriptionZh) || v.description || '';
  const photosOf = v => Array.isArray(v.photos) ? v.photos.filter(p=>p && p.src) : [];
  // The grid paints ~220px cards, so it loads 640px thumbnails instead of the
  // 2400px originals; the lightbox still opens the full-size photo.
  const thumbOf = source => source.startsWith('/img/travel/') ? '/img/travel-thumbs/' + source.slice('/img/travel/'.length) : source;
  const gridURL = source => {
    const preview = window.PhotoPrivacy?.previewURL(source) || source;
    const thumb = thumbOf(source);
    // Protected portraits carry a cache-busting query on their preview; keep it.
    return preview === source ? thumb : thumb + new URL(preview, location.href).search;
  };
  const photoMonthOf = photo => typeof photo.date === 'string' && /^\d{4}-(0[1-9]|1[0-2])(?:-\d{2})?$/.test(photo.date) ? photo.date.slice(0,7) : '';
  const photoMonthsOf = v => [...new Set(photosOf(v).map(photoMonthOf).filter(Boolean))].sort();
  const formatMonth = month => {
    const [year, number] = month.split('-');
    return zh ? `${year}年${Number(number)}月` : new Intl.DateTimeFormat('en', {month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(`${month}-01T00:00:00Z`));
  };
  const formatTrip = trip => trip.start===trip.end ? formatMonth(trip.start) : `${formatMonth(trip.start)}–${formatMonth(trip.end)}`;
  const formatPhotoDate = date => /^\d{4}-\d{2}$/.test(date || '') ? formatMonth(date) : date;
  // Keep configured journeys together; otherwise show the known photo range as one period.
  const tripsOf = v => {
    const months=photoMonthsOf(v);
    const periods=Array.isArray(v.trips) && v.trips.length ? v.trips : months.length ? [{start:months[0],end:months[months.length-1]}] : [];
    return periods.map(trip=>({
      ...trip,
      key:`${trip.start}/${trip.end}`,
      photos:photosOf(v).filter(photo=>{const month=photoMonthOf(photo);return month && month>=trip.start && month<=trip.end})
    })).sort((a,b)=>a.start.localeCompare(b.start));
  };
  const photoPeriodsText = v => {
    if (v.id === 'beijing' || v.id === 'jinjiang') return '';
    const trips=tripsOf(v);
    if(trips.length)return trips.map(formatTrip).join(zh ? '、' : ', ');
    const months = photoMonthsOf(v);
    if (!months.length) return '';
    return months.map(formatMonth).join(zh ? '、' : ', ');
  };
  const make = (tag, cls, value) => { const e=document.createElement(tag); if(cls)e.className=cls; if(value)e.textContent=value; return e; };
  // Derive status from the whole destination, never the currently filtered album.
  const plannedIds = new Set(visits.filter(v=>!photosOf(v).length).map(v=>v.id));
  const isPlanned = v => plannedIds.has(v.id);
  const plannedLabel = text('待出行','Planned');
  const markerIcon = (status='visited') => L.divIcon({className:'travel-pin travel-pin--'+status,html:'<svg aria-hidden="true" viewBox="0 0 24 30"><path d="M12 1C6 1 2 5.5 2 11c0 7 10 17 10 17s10-10 10-17C22 5.5 18 1 12 1Z"/><circle cx="12" cy="11" r="3"/></svg>',iconSize:[16,20],iconAnchor:[8,18]});
  const countText = n => text(`${n} 个地点`, `${n} ${n===1?'place':'places'}`);
  const photoCountText = n => text(`${n} 张照片`, `${n} ${n===1?'photo':'photos'}`);
  const plannedSwitch=app.querySelector('[data-show-planned]');
  plannedSwitch.hidden=!plannedIds.size;
  let showPlanned=false;
  const visible=v=>showPlanned || !isPlanned(v);
  const updateCounts=()=>{
    const active=visits.filter(visible);
    app.querySelector('[data-travel-count]').textContent=countText(active.length);
    const groups=new Set(active.flatMap(v=>[v.group,v.geoGroup]));
    app.querySelectorAll('[data-travel-country]').forEach(button=>{
      button.hidden=!groups.has(button.dataset.travelCountry);
    });
  };
  app.querySelector('[data-visited-count]').textContent=visits.length-plannedIds.size;
  app.querySelector('[data-planned-count]').textContent=plannedIds.size;
  const colors = () => document.documentElement.dataset.scheme === 'dark'
    ? {land:'#53605f', border:'#75817d', line:'#7b8881', visited:'#da9877', stroke:'#f0bc9d', planned:'#4fb9aa', plannedStroke:'#80e5ce', selected:'#83aef0', selectedStroke:'#c7dcff'}
    : {land:'#e9ece7', border:'#cbd3cd', line:'#c8d0c9', visited:'#edab89', stroke:'#bd7558', planned:'#70cdb9', plannedStroke:'#12816e', selected:'#5687cd', selectedStroke:'#315da0'};
  const maps={};
  let mapViewRequested=false;
  // Keep hidden destinations out of Leaflet's click and keyboard targets.
  const registerPlanned=(item,group,layer)=>{
    item.plannedLayers.push({group,layer});
    if(!showPlanned)group.removeLayer(layer);
  };
  // Bounds of the bundled country/region outlines; South Korea also includes Jeju.
  const countryViews={
    china:[[18.197701,73.675379],[53.4588,135.026311]],
    'hong-kong':[[22.1367222,113.8171111],[22.5683333,114.5024444]],
    macao:[[22.0766667,113.5281667],[22.2169528,113.6301389]],
    japan:[[31.029579,129.408463],[45.551483,145.543137]],
    'south-korea':[[33.1952352,126.117398],[38.612243,129.468304]],
    russia:[[41.151416,19.66064],[81.2504,190.10042]]
  };
  let selectedId=null;
  const byId=new Map(visits.map(v=>[v.id,v]));
  const plannedBounds=new Map();
  const areaVisits = props => byId.has(props.id) ? [byId.get(props.id)] : (props.visitIds || []).map(id=>byId.get(id)).filter(Boolean);
  const areaStyle = (props,c) => {
    const locations=areaVisits(props);
    const selected=locations.some(v=>v.id===selectedId);
    // Keep a shared area visited if any of its pins has photos, e.g. Aba.
    const planned=locations.every(isPlanned);
    return {
      color:selected?c.selectedStroke:planned?c.plannedStroke:c.stroke,
      fillColor:planned?c.planned:selected?c.selected:c.visited,
      weight:selected?2:1.5,
      fillOpacity:selected?.85:.65
    };
  };
  const refreshSelection = () => {
    const c=colors();
    Object.values(maps).forEach(item=>{
      item.areas?.setStyle(feature=>areaStyle(feature.properties,c));
      item.markers.eachLayer(marker=>{
        const selected=marker.options.visitId===selectedId && selectedId!==null;
        marker.getElement()?.classList.toggle('travel-pin--selected',selected);
        marker.setZIndexOffset(selected?2000:plannedIds.has(marker.options.visitId)?1000:0);
      });
    });
  };
  // Opening a 2400px original is a cold fetch, so the dialog used to paint the
  // previously opened photo until the new one arrived. Show this photo's own
  // cached thumbnail immediately, swap in the original once it is decoded, and
  // warm the neighbouring originals so the next click is instant.
  const loadingText = text('加载中…','Loading…');
  const prefetched = new Set();
  const prefetchPhoto = source => {
    if (prefetched.has(source)) return;
    prefetched.add(source);
    const warm = new Image();
    warm.decoding = 'async';
    warm.src = source;
  };
  const prefetchAround = (photo, list) => {
    const index = Array.isArray(list) ? list.indexOf(photo) : -1;
    if (index < 0) return;
    [index + 1, index + 2, index - 1].forEach(offset => {
      const neighbour = list[index + offset];
      if (neighbour && !window.PhotoPrivacy?.isProtected(neighbour.src)) prefetchPhoto(neighbour.src);
    });
  };
  let photoRequest = 0;
  const showPhoto = (photo, list) => {
    if (window.PhotoPrivacy?.isProtected(photo.src)) {
      window.PhotoPrivacy.open(photo.src, (zh && photo.captionZh)||photo.caption||'');
      return;
    }
    const image=lightbox.querySelector('[data-travel-lightbox-image]');
    const caption=(zh && photo.captionZh)||photo.caption||'';
    const request=++photoRequest;
    image.src=gridURL(photo.src); image.alt=caption || text('旅行照片','Travel photo');
    lightbox.querySelector('[data-travel-lightbox-caption]').textContent=[caption,formatPhotoDate(photo.date)].filter(Boolean).join(' · ');
    lightbox.dataset.loadingText=loadingText; lightbox.dataset.loading='true';
    if(typeof lightbox.showModal==='function' && !lightbox.open) lightbox.showModal();
    const full=new Image();
    full.decoding='async';
    const swap=()=>{ if(request!==photoRequest) return; image.src=photo.src; delete lightbox.dataset.loading; };
    full.onload=()=>{ (typeof full.decode==='function' ? full.decode() : Promise.resolve()).then(swap,swap); };
    full.onerror=()=>{ if(request===photoRequest) delete lightbox.dataset.loading; };
    full.src=photo.src;
    prefetchAround(photo,list);
  };
  // Keep the current timeline, filter and photo scroll position intact under the dialog.
  guideButton.addEventListener('click',()=>{
    const visit = visits.find(v=>v.id===selectedId);
    if(!visit || !guides[visit.id])return;
    const [subtitle, ...paragraphs] = guides[visit.id];
    guide.querySelector('#guide-title').textContent = nameOf(visit);
    guide.querySelector('[data-guide-subtitle]').textContent = subtitle;
    guide.querySelector('[data-guide-copy]').replaceChildren(...paragraphs.map(p=>make('p','',p)));
    guide.showModal();
    guide.querySelector('.travel-guide-body').scrollTop = 0;
  });
  guide.addEventListener('click',event=>{if(event.target===guide)guide.close()});
  guide.addEventListener('close',()=>guideButton.focus({preventScroll:true}));
  const showPlace = (visit,demo=false) => {
    selectedId=visit.id; refreshSelection();
    guideButton.hidden = demo || !guides[visit.id];
    guideButton.setAttribute('aria-label',text(`地点介绍：${nameOf(visit)}`,`About ${nameOf(visit)}`));
    reset.hidden=false; content.replaceChildren();
    const heading=make('div','travel-place-heading');
    if(demo)heading.append(make('span','travel-detail-label',text('示例 · 非真实行程','Example · not a real trip')));
    const photos=photosOf(visit);
    const trips=tripsOf(visit);
    const definedAlbums=Array.isArray(visit.albums)?visit.albums.filter(a=>a&&a.name&&a.nameZh):[];
    const hasAlbums=definedAlbums.length>0 || photos.some(photo=>photo.album && photo.albumZh);
    const hasTimeline=!demo && visit.id!=='beijing' && visit.id!=='jinjiang' && trips.length>0;
    const title=make('h2','travel-place-title');
    const location=make('span','travel-place-title__location');
    location.append(make('span','travel-place-title__name',nameOf(visit)));
    const region=regionOf(visit);
    if(region && region!==nameOf(visit)){
      const label=make('span','travel-place-title__region',region);label.title=region;location.append(label);
    }
    title.append(location);
    const dates=demo || hasTimeline?'':photoPeriodsText(visit);
    if(dates)title.append(make('span','travel-place-title__dates',text('照片记录：','Photo dates: ')+dates));
    const count=make('span','travel-place-title__dates',isPlanned(visit)?plannedLabel:photoCountText(photos.length));
    if(isPlanned(visit))count.classList.add('travel-planned');
    count.dataset.travelPhotoCount='';count.setAttribute('aria-live','polite');count.setAttribute('aria-atomic','true');
    title.append(count);
    heading.append(title);
    if(visit.date)heading.append(make('p','',visit.date));
    content.append(heading);
    if(descOf(visit))content.append(make('p','',descOf(visit)));
    const years=[...new Set(photos.map(photo=>/^\d{4}-\d{2}-\d{2}$/.test(photo.date || '')?photo.date.slice(0,4):'').filter(Boolean))].sort().reverse();
    // Small Xinjiang albums need no dropdown; Xiamen's year albums duplicate its timeline.
    const groupBy=visit.group==='xinjiang' || visit.id==='xiamen'?null:hasAlbums?'album':!hasTimeline && years.length>1?'year':null;
    const groups=new Map();
    if(groupBy==='album')definedAlbums.forEach(album=>groups.set(album.name,{label:zh?album.nameZh:album.name,photos:[],planned:true}));
    if(groupBy)photos.forEach(photo=>{
      const year=/^\d{4}-\d{2}-\d{2}$/.test(photo.date || '')?photo.date.slice(0,4):'';
      const key=groupBy==='album' ? (photo.album && photo.albumZh ? photo.album : '__other') : (year || '__other');
      const label=key==='__other'?text('其他','Other'):groupBy==='album'?(zh?photo.albumZh:photo.album):key;
      if(!groups.has(key))groups.set(key,{label,photos:[]});
      groups.get(key).photos.push(photo);
    });
    let selectedTrip='';
    let albumSelect;
    let renderPhotos=null;
    const photosInTrip=()=>selectedTrip?(trips.find(trip=>trip.key===selectedTrip)?.photos||[]):photos;
    const updateAlbumOptions=()=>{
      if(!albumSelect)return;
      const available=photosInTrip();
      const all=make('option','',text(`全部照片（${available.length}）`,`All photos (${available.length})`));all.value='';
      albumSelect.replaceChildren(all);
      const entries=groupBy==='year'?[...groups.entries()].sort((a,b)=>a[0]==='__other'?1:b[0]==='__other'?-1:b[0].localeCompare(a[0])):[...groups.entries()];
      entries.forEach(([key,group])=>{
        const total=group.photos.filter(photo=>available.includes(photo)).length;
        if(!total && !group.planned)return;
        const option=make('option','',`${group.label} (${total})`);option.value=key;albumSelect.append(option);
      });
    };
    if(!photos.length){
      const message=guideButton.hidden
        ? text('这趟旅行还在计划中。','This trip is still in the planning stages.')
        : text('出发前，先读读「地点介绍」。','Select “About” to explore this destination before the trip.');
      content.append(make('p','',message));
    }
    else {
      const grid=make('div','travel-photos');
      grid.id='travel-photo-grid';
      renderPhotos=shown=>{
        count.textContent=shown.length===photos.length?photoCountText(photos.length):text(`${shown.length} / ${photos.length} 张照片`,`${shown.length} / ${photos.length} photos`);
        grid.replaceChildren();
        shown.forEach(photo=>{
        const btn=make('button','travel-photo');btn.type='button';
        const img=make('img');img.loading='lazy';img.alt=(zh && photo.captionZh)||photo.caption||text('旅行照片','Travel photo');
        // Fall back to the full-size photo only when the thumbnail is really
        // unavailable. Fast scrolling aborts in-flight thumbnail requests, and
        // treating that as "missing" would trade a 51 KB thumbnail for a 600 KB
        // original, so retry the thumbnail once before giving up on it.
        const fullSize=window.PhotoPrivacy?.previewURL(photo.src)||photo.src;
        const thumb=gridURL(photo.src);
        let thumbAttempts=0,usingFullSize=false;
        img.addEventListener('error',()=>{
          if(usingFullSize)return;
          if(thumbAttempts<1){thumbAttempts+=1;setTimeout(()=>{img.src=thumb;},150);return;}
          usingFullSize=true;img.src=fullSize;
        });
        img.src=thumb;
        btn.append(img);
        if (window.PhotoPrivacy?.isProtected(photo.src)) {
          const badge=make('span','photo-privacy-badge',text('🔒 回答问题查看','🔒 Answer to view'));
          badge.setAttribute('aria-hidden','true');btn.append(badge);
        }
        const caption=make('span','travel-photo__caption',img.alt);
        if(photo.date){const date=make('time','travel-photo__date',formatPhotoDate(photo.date));date.dateTime=photo.date;caption.append(date)}
        btn.append(caption);btn.setAttribute('aria-label',(window.PhotoPrivacy?.isProtected(photo.src)?text('回答问题查看人像：','Answer a question to view this portrait: '):text('查看照片：','View photo: '))+[img.alt,formatPhotoDate(photo.date)].filter(Boolean).join(' · '));btn.addEventListener('click',()=>showPhoto(photo,shown));grid.append(btn)
        });
      };
      if(hasTimeline){
        heading.classList.add('travel-place-heading--timeline');
        const timeline=make('section','travel-timeline');
        timeline.setAttribute('aria-label',text('按行程筛选照片','Filter photos by journey'));
        const track=make('ol','travel-timeline__track');
        const points=[{key:'',photos},...trips];
        const buttons=[];
        points.forEach(trip=>{
          const item=make('li','travel-timeline__item');
          const button=make('button','travel-timeline__point');button.type='button';button.dataset.photoTrip=trip.key;
          button.setAttribute('aria-pressed',String(trip.key===''));button.setAttribute('aria-controls',grid.id);
          const dot=make('span','travel-timeline__dot');dot.setAttribute('aria-hidden','true');
          const label=trip.key?formatTrip(trip):text('全部','All');
          const date=make(trip.key && trip.start===trip.end?'time':'span','travel-timeline__date',label);
          if(date.tagName==='TIME')date.dateTime=trip.start;
          button.append(dot,date,make('span','travel-timeline__count',photoCountText(trip.photos.length)));
          button.addEventListener('click',()=>{
            selectedTrip=trip.key;
            buttons.forEach(point=>point.setAttribute('aria-pressed',String(point===button)));
            updateAlbumOptions();renderPhotos(photosInTrip());content.scrollTop=0;
          });
          buttons.push(button);item.append(button);track.append(item);
        });
        timeline.append(track);heading.append(timeline);
      }
      content.append(grid);renderPhotos(photos);
    }
    if(groups.size>1){
      const filter=make('div','travel-album-filter');
      const label=make('label','travel-album-filter__label',groupBy==='album'?text('按地点查看','Browse by place'):text('按年份查看','Browse by year'));
      const select=make('select','travel-album-filter__select');select.id='travel-album-select';label.htmlFor=select.id;
      albumSelect=select;updateAlbumOptions();
      select.addEventListener('change',()=>{const available=photosInTrip();const group=groups.get(select.value);renderPhotos?.(select.value && group?available.filter(photo=>group.photos.includes(photo)):available);content.scrollTop=0});
      filter.append(label,select);heading.append(filter);
    }
    content.scrollTop=0;
  };
  const onSelect = visit => {showPlace(visit);if(window.matchMedia('(max-width: 850px)').matches)app.querySelector('.travel-panel').scrollIntoView({behavior:'smooth',block:'start'})};
  const fit = scope => {
    const {map}=maps[scope];
    const points=visits.filter(visible).map(v=>[Number(v.latitude),Number(v.longitude)]);
    if(!points.length){map.setView([30,105],3);return;}
    const bounds=L.latLngBounds(points);
    const padding=window.matchMedia('(max-width: 850px)').matches ? .25 : .15;
    map.stop().fitBounds(showPlanned?bounds:bounds.pad(padding),{
      padding:showPlanned?[18,24]:[0,0],maxZoom:6,animate:false
    });
  };
  const districtCredits='<a href="https://data.humdata.org/dataset/cod-ab-fji" title="POPGIS, Fiji Islands Bureau of Statistics, PCRAFI · simplified district boundaries">Fiji: POPGIS / FIBOS / PCRAFI</a> · <a href="https://data.humdata.org/dataset/cod-ab-egy" title="Merged and simplified district boundaries for Giza">Egypt: CAPMAS / SALB</a> (<a href="https://creativecommons.org/licenses/by/3.0/igo/">CC BY-IGO</a>)';
  ['combined'].forEach(scope=>{
    const map=L.map(app.querySelector(`[data-map="${scope}"]`),{scrollWheelZoom:true,zoomSnap:0.25,zoomDelta:0.5,wheelPxPerZoomLevel:240,worldCopyJump:true,minZoom:0,maxZoom:12}).setView([30,105],3);
    map.attributionControl.setPrefix('<a href="https://leafletjs.com/">Leaflet</a>');
    map.attributionControl.addAttribution('Map: <a href="https://www.naturalearthdata.com/">Natural Earth</a> &amp; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>');
    const markers=L.layerGroup().addTo(map);maps[scope]={map,markers,plannedLayers:[]};
    visits.forEach(v=>{
      const icon=markerIcon(isPlanned(v)?'planned':'visited');
      const pinLabel=isPlanned(v)?nameOf(v)+' · '+plannedLabel:nameOf(v);
      const marker=L.marker([Number(v.latitude),Number(v.longitude)],{icon,title:pinLabel,alt:pinLabel,keyboard:true,visitId:v.id,zIndexOffset:isPlanned(v)?1000:0}).addTo(markers)
        .on('click',()=>onSelect(v))
        .on('keydown',event=>{
          const key=event.originalEvent.key;
          if(key!=='Enter' && key!==' ')return;
          L.DomEvent.stop(event.originalEvent);
          onSelect(v);
          (guideButton.hidden?reset:guideButton).focus({preventScroll:true});
        });
      if(isPlanned(v))registerPlanned(maps[scope],markers,marker);
    });
  });
  app.querySelectorAll('[data-travel-country]').forEach(button=>button.addEventListener('click',()=>{
    const bounds=countryViews[button.dataset.travelCountry] || data.groups[button.dataset.travelCountry]?.bounds;
    if(bounds){
      mapViewRequested=true;
      maps.combined.map.flyToBounds(bounds,{padding:[16,16],maxZoom:12,duration:.75,animate:!window.matchMedia('(prefers-reduced-motion: reduce)').matches});
    }
  }));
  const areaSize = feature => {let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;const scan=x=>{if(Array.isArray(x)&&typeof x[0]==='number'){minX=Math.min(minX,x[0]);maxX=Math.max(maxX,x[0]);minY=Math.min(minY,x[1]);maxY=Math.max(maxY,x[1])}else if(Array.isArray(x))x.forEach(scan)};scan(feature.geometry.coordinates);return (maxX-minX)*(maxY-minY)};
  Promise.all(['world','admin1-lines','visited-areas'].map(name=>fetch('/data/travel-map/'+name+'.geojson?v='+encodeURIComponent(app.dataset.mapVersion || '')).then(r=>{if(!r.ok)throw Error('Map data unavailable');return r.json()}))).then(([world,lines,areas])=>{
    // Keep Russia's eastern polygons beside +180°, so its view does not span the whole world.
    const unwrap=coordinates=>typeof coordinates[0]==='number'
      ? [coordinates[0]<0?coordinates[0]+360:coordinates[0],...coordinates.slice(1)]
      : coordinates.map(unwrap);
    const displayWorld={...world,features:world.features.map(feature=>{
      const bounds=feature.bbox;
      if(!bounds || bounds[0]>-170 || bounds[2]<170 || bounds[1]<0)return feature;
      return {...feature,bbox:[19.66064,bounds[1],190.10042,bounds[3]],geometry:{...feature.geometry,coordinates:unwrap(feature.geometry.coordinates)}};
    })};
    areas.features.sort((a,b)=>areaSize(b)-areaSize(a));
    Object.entries(maps).forEach(([scope,item])=>{
      const c=colors();
      item.base=L.geoJSON(displayWorld,{interactive:false,style:{color:c.border,weight:1,fillColor:c.land,fillOpacity:1}}).addTo(item.map);
      item.boundaries=L.geoJSON(lines,{interactive:false,style:{color:c.line,weight:.65,opacity:.8}}).addTo(item.map);
      item.areas=L.geoJSON(areas,{
        filter:feature=>areaVisits(feature.properties).length>0,
        style:feature=>areaStyle(feature.properties,c),
        onEachFeature:(feature,layer)=>{
          const props=feature.properties;
          const candidates=areaVisits(props);
          // Frame the part containing the pin, so distant islands do not shrink the city.
          const place=byId.get(props.id);
          if(place && isPlanned(place)){
            const rings=layer.getLatLngs();
            const polygons=feature.geometry.type==='MultiPolygon'?rings:[rings];
            const bounds=polygons.map(p=>L.latLngBounds(p[0])).find(b=>b.contains([place.latitude,place.longitude]));
            if(bounds)plannedBounds.set(place.id,bounds);
          }
          const name=nameOf(props)||nameOf(byId.get(props.id));
          layer.bindTooltip(()=>candidates.every(isPlanned) ? name+' · '+plannedLabel : name);
          layer.on('click',event=>{
            const distance=v=>item.map.distance(event.latlng,[Number(v.latitude),Number(v.longitude)]);
            const nearest=candidates.filter(visible).reduce((best,v)=>distance(v)<distance(best)?v:best);
            onSelect(nearest);
          });
        }
      });
      item.areas.getLayers().forEach(layer=>{
        if(areaVisits(layer.feature.properties).every(isPlanned))registerPlanned(item,item.areas,layer);
      });
      item.areas.addTo(item.map);
    });
    refreshSelection();
  }).catch(()=>{app.querySelector('[data-travel-error]').hidden=false});
  new MutationObserver(()=>{const c=colors();Object.values(maps).forEach(item=>{item.base?.setStyle({color:c.border,fillColor:c.land});item.boundaries?.setStyle({color:c.line});});refreshSelection()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-scheme']});
  const focusPlace = visit => {
    mapViewRequested=true;
    const map=maps.combined.map;
    const bounds=plannedBounds.get(visit.id);
    map.stop();
    if(bounds)map.fitBounds(bounds,{padding:[26,36],maxZoom:11,animate:false});
    else {
      const zoom=isPlanned(visit)?9:Math.min(Math.max(map.getZoom(),5),8);
      map.setView([Number(visit.latitude),Number(visit.longitude)],zoom);
    }
    showPlace(visit);
  };
  let demoMarker;
  const expandedGroups=new Set();
  const expandedCountries=new Set();
  const showList = () => {
    selectedId=null; refreshSelection();
    if(demoMarker){maps.combined.markers.removeLayer(demoMarker);demoMarker=null}
    guideButton.hidden=true;
    reset.hidden=true;content.replaceChildren();content.append(make('h2','',text('每一段旅程','Every journey')));
    content.append(make('p','',visits.length?text('展开国家和地区，选择地点查看介绍与照片。','Choose a place to see its introduction and photos.'):text('旅行记录还在慢慢整理。','My travel journal is still taking shape.')));
    const countries=new Map();
    visits.filter(visible).forEach(v=>{
      const groupId=v.group && data.groups?.[v.group] ? v.group : 'other';
      const countryId=v.geoGroup==='china' ? 'china' : groupId;
      if(!countries.has(countryId))countries.set(countryId,new Map());
      const groups=countries.get(countryId);
      if(!groups.has(groupId))groups.set(groupId,[]);
      groups.get(groupId).push(v);
    });
    const configured=Object.keys(data.groups || {}).sort((a,b)=>(data.groups[a].order ?? 9999)-(data.groups[b].order ?? 9999));
    const countryOrder=['china',...configured.filter(id=>id!=='china'),...Array.from(countries.keys()).filter(id=>id!=='china' && !configured.includes(id))].filter(id=>countries.has(id));
    const disclosure=(label,count,state,key,cls)=>{
      const section=make('details',`travel-group ${cls}`);
      section.open=state.has(key);
      section.addEventListener('toggle',()=>{if(section.open)state.add(key);else state.delete(key)});
      const summary=make('summary','travel-group__header');
      summary.append(make('strong','',label),make('span','travel-group__count',countText(count)),make('span','travel-group__chevron','›'));
      section.append(summary);
      return section;
    };
    const placeList=locations=>{
      const list=make('div','travel-group__places');
      locations.forEach(v=>{const btn=make('button','travel-place');btn.type='button';const label=make('span');label.append(make('strong','',nameOf(v)));const meta=[regionOf(v),v.date,isPlanned(v)?plannedLabel:photoCountText(photosOf(v).length)].filter(Boolean).join(' · ');if(meta)label.append(make('small','',meta));btn.append(label,make('span','','↗'));btn.addEventListener('click',()=>focusPlace(v));list.append(btn)});
      return list;
    };
    countryOrder.forEach(countryId=>{
      const groups=countries.get(countryId);
      const locations=Array.from(groups.values()).flat();
      const info=data.groups?.[countryId] || {};
      const label=countryId==='china'?text('中国','China'):(zh && info.nameZh)||info.name||text('其他地点','Other places');
      const country=disclosure(label,locations.length,expandedCountries,countryId,'travel-country');
      country.dataset.country=countryId;
      if(groups.size===1 && groups.has(countryId))country.append(placeList(locations));
      else {
        const regions=make('div','travel-country__regions');
        const order=[...configured.filter(id=>groups.has(id)),...Array.from(groups.keys()).filter(id=>!configured.includes(id))];
        order.forEach(id=>{
          const info=data.groups?.[id] || {};
          const region=disclosure((zh && info.nameZh)||info.name||text('其他地点','Other places'),groups.get(id).length,expandedGroups,`${countryId}/${id}`,'travel-region');
          region.dataset.group=id;
          region.append(placeList(groups.get(id)));regions.append(region);
        });
        country.append(regions);
      }
      content.append(country);
    });
    if(!visits.length && data.demo){const demo=make('button','travel-demo-button',text('✦ 查看示例地点','✦ Explore an example'));demo.type='button';demo.addEventListener('click',()=>{const v=data.demo;const icon=markerIcon('demo');demoMarker=L.marker([Number(v.latitude),Number(v.longitude)],{icon,title:nameOf(v),alt:nameOf(v),visitId:v.id}).addTo(maps.combined.markers).on('click',()=>showPlace(v,true));requestAnimationFrame(()=>maps.combined.map.setView([Number(v.latitude),Number(v.longitude)],5));showPlace(v,true)});content.append(demo)}
  };
  plannedSwitch.addEventListener('click',()=>{
    showPlanned=!showPlanned;
    plannedSwitch.setAttribute('aria-checked',String(showPlanned));
    updateCounts();
    Object.values(maps).forEach(item=>{
      if(showPlanned)item.map.attributionControl.addAttribution(districtCredits);
      else item.map.attributionControl.removeAttribution(districtCredits);
      item.plannedLayers.forEach(({group,layer})=>{
        if(showPlanned)group.addLayer(layer);
        else group.removeLayer(layer);
      });
    });
    if(!selectedId || (!showPlanned && plannedIds.has(selectedId)))showList();
    else refreshSelection();
    fit('combined');
  });
  updateCounts();
  reset.addEventListener('click',showList);
  lightbox.querySelector('[data-travel-close]').addEventListener('click',()=>lightbox.close());
  lightbox.addEventListener('click',e=>{if(e.target===lightbox)lightbox.close()});
  showList();requestAnimationFrame(()=>{if(!mapViewRequested)fit('combined')});
})();

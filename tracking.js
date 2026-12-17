/* Consent-based GA4 tracking. No enquiry message or form values are sent. */
(function(){
'use strict';
var ID='G-5E3Y9HWRDK',KEY='artesia_analytics_consent_v1',enabled=false,loaded=false,choice=null;
try{choice=localStorage.getItem(KEY)}catch(e){}
var canonical=document.querySelector('link[rel="canonical"]'),page=canonical?canonical.href:location.origin+location.pathname,ref='';
try{if(document.referrer)ref=new URL(document.referrer).origin}catch(e){}
function gtag(){window.dataLayer.push(arguments)}
function start(){
 if(loaded)return;loaded=true;enabled=true;
 window['ga-disable-'+ID]=false;window.dataLayer=window.dataLayer||[];window.gtag=gtag;
 gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
 gtag('consent','update',{analytics_storage:'granted'});
 gtag('js',new Date());
 gtag('config',ID,{page_location:page,page_referrer:ref,allow_google_signals:false,allow_ad_personalization_signals:false});
 var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;document.head.appendChild(s);
}
function save(v){
 choice=v;try{localStorage.setItem(KEY,v)}catch(e){}
 if(v==='allow'){
  if(loaded&&!enabled){enabled=true;window['ga-disable-'+ID]=false;gtag('consent','update',{analytics_storage:'granted'})}else start();
 }else{
  enabled=false;window['ga-disable-'+ID]=true;if(loaded)gtag('consent','update',{analytics_storage:'denied'});
  document.cookie.split(';').forEach(function(c){var n=c.split('=')[0].trim();if(/^_ga(?:_|$)/.test(n)){document.cookie=n+'=; Max-Age=0; path=/';document.cookie=n+'=; Max-Age=0; path=/; domain=artesiafloor.com'}});
 }
 banner.hidden=true;
}
function track(source,done){
 var fired=false,timer;function finish(){if(fired)return;fired=true;clearTimeout(timer);if(done)done()}
 if(!enabled){finish();return}
 var p={enquiry_source:source,page_location:page};
 if(done){p.event_callback=finish;p.event_timeout=350;timer=setTimeout(finish,400)}
 try{gtag('event','whatsapp_click',p)}catch(e){finish()}
}
function navigate(url,source){track(source,function(){location.href=url})}
window.ArtesiaAnalytics={navigateToWhatsApp:navigate};
document.addEventListener('click',function(e){
 var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;
 if(!a||!/^https:\/\/wa\.me\/60163625245(?:[?\/]|$)/.test(a.href)||e.defaultPrevented)return;
 if(enabled&&e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&(!a.target||a.target==='_self')){e.preventDefault();navigate(a.href,'link')}else track('link')
},true);
var banner=document.createElement('section');banner.id='analytics-consent';banner.setAttribute('aria-label','Analytics cookie preferences');banner.className='analytics-consent';banner.hidden=choice==='allow'||choice==='reject';
banner.innerHTML='<p>We use optional analytics cookies to understand website visits and enquiry clicks. <a href="privacy.html">Privacy Policy</a></p><div><button type="button" data-choice="reject">Reject analytics</button><button type="button" data-choice="allow">Allow analytics</button></div>';
banner.querySelector('[data-choice="reject"]').addEventListener('click',function(){save('reject')});
banner.querySelector('[data-choice="allow"]').addEventListener('click',function(){save('allow')});
var header=document.querySelector('header');if(header)header.insertAdjacentElement('afterend',banner);else document.body.prepend(banner);
var settings=document.createElement('button');settings.type='button';settings.className='analytics-settings';settings.textContent='Cookie settings';
settings.addEventListener('click',function(){banner.hidden=false;banner.scrollIntoView({block:'center'});banner.querySelector('button').focus()});
(document.querySelector('footer .wrap')||document.querySelector('footer')||document.body).appendChild(settings);
if(choice==='allow')start();
}());
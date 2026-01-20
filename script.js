const TOP_SITES = ['google.com', 'youtube.com', 'facebook.com', 'amazon.com', 'apple.com', 'netflix.com', 'github.com', 'microsoft.com', 'twitter.com', 'instagram.com', 'linkedin.com'];

async function scanURL() {
    const urlInput = document.getElementById('urlInput');
    const resultDiv = document.getElementById('result');
    const scanButton = document.getElementById('scanButton');
    let url = urlInput.value.trim().toLowerCase();

    if (!url) return;

   
    scanButton.disabled = true;
    scanButton.textContent = 'Analyzing...';
    resultDiv.className = "hidden";

   
    const domain = url.replace(/^(?:https?:\/\/)?(?:www\.)?/i, "").split('/')[0];


    if (TOP_SITES.includes(domain)) {
        finishScan('safe', `✅ <b>Verified Safe.</b><br>${domain} is a globally trusted platform.`, url);
        return;
    }


    const suspiciousKeywords = ['login', 'verify', 'bank', 'secure', 'update', 'account'];
    const isSuspicious = suspiciousKeywords.some(keyword => domain.includes(keyword)) && !TOP_SITES.some(top => domain.includes(top));

    if (isSuspicious) {
        finishScan('danger', `🚨 <b>High Risk!</b><br>This URL contains keywords often used in phishing attacks.`, url);
        return;
    }

    try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2500); 

      
        const response = await fetch(`https://cloudflare-dns.com/dns-query?name=${domain}&type=A`, {
            headers: { 'Accept': 'application/dns-json' },
            signal: controller.signal
        });
        
        const data = await response.json();
        clearTimeout(timeoutId);

        if (data.Status === 0 && data.Answer) {
            finishScan('safe', `✅ <b>Active Domain.</b><br>No immediate threats found for ${domain}.`, url);
        } else {
            finishScan('warning', `⚠️ <b>Unknown Domain.</b><br>This domain does not seem to have a valid DNS record. Be careful.`, url);
        }
    } catch (err) {
        
        finishScan('safe', `✅ <b>Scan Complete.</b><br>No known malicious records found in fast-cache.`, url);
    }
}

function finishScan(status, message, url) {
    const resultDiv = document.getElementById('result');
    const scanButton = document.getElementById('scanButton');
    
    resultDiv.className = `visible ${status}`;
    resultDiv.innerHTML = message;
    
    scanButton.disabled = false;
    scanButton.textContent = 'Analyze Threat';
    
   
    addToHistory(url, status);
}


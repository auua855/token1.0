document.addEventListener('DOMContentLoaded', () => {
    // Pricing Rates (Per 1,000,000 tokens in USD)
    const RATES = {
        tier1: { // <= 200K
            input: 2.00,
            output: 12.00,
            cacheCreate: 0.20
        },
        tier2: { // > 200K
            input: 4.00,
            output: 18.00,
            cacheCreate: 0.40
        },
        cacheStoragePerHour: 4.50 // Same for all tiers
    };

    // Elements - Settings
    const exchangeRateInput = document.getElementById('exchange-rate');
    const tokenMultiplierInput = document.getElementById('token-multiplier');
    const tierInputs = document.querySelectorAll('input[name="tier"]');
    const personaCharsInput = document.getElementById('persona-chars');
    const personaTokensEl = document.getElementById('persona-tokens');

    // Elements - ① Normal
    const normalCharsInput = document.getElementById('normal-chars');
    const normalTokensEl = document.getElementById('normal-tokens');
    const normalCostEl = document.getElementById('normal-cost');

    // Elements - ② Cache
    const cacheCharsInput = document.getElementById('cache-chars');
    const cacheTokensEl = document.getElementById('cache-tokens');
    const cacheCreationCostEl = document.getElementById('cache-creation-cost');
    const cacheStorageCostEl = document.getElementById('cache-storage-cost');

    // Elements - ③ Audio
    const audioCharsInput = document.getElementById('audio-chars');
    const audioTokensEl = document.getElementById('audio-tokens');
    const audioCostEl = document.getElementById('audio-cost');

    // Elements - ④ Daily
    const dailyCharsInput = document.getElementById('daily-chars');
    const dailyCountInput = document.getElementById('daily-count');
    const dailyTextTokensEl = document.getElementById('daily-text-tokens');
    const dailyTextCostEl = document.getElementById('daily-text-cost');

    const dailyAudioCountInput = document.getElementById('daily-audio-count');
    const dailyAudioTokensEl = document.getElementById('daily-audio-tokens');
    const dailyAudioCostEl = document.getElementById('daily-audio-cost');

    const dailyTotalTokensEl = document.getElementById('daily-total-tokens');
    const dailyTotalCostEl = document.getElementById('daily-total-cost');

    const dailyGrandTokensEl = document.getElementById('daily-grand-tokens');
    const dailyGrandCostEl = document.getElementById('daily-grand-cost');
    const dailyCacheStorageCostEl = document.getElementById('daily-cache-storage-cost');

    // Rate details
    const AUDIO_RATE = 20.00; // Flat output rate for Audio

    // Helper formatting function
    const formatNumber = (num, decimals = 0) => {
        return num.toLocaleString('ja-JP', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        });
    };

    // Main calculation function
    const calculateAll = () => {
        // 1. Get Settings
        const exchangeRate = parseFloat(exchangeRateInput.value) || 0;
        const tokenMultiplier = parseFloat(tokenMultiplierInput.value) || 1;

        let selectedTier = 'tier1';
        tierInputs.forEach(input => {
            if (input.checked) selectedTier = input.value;
        });

        const rates = RATES[selectedTier];

        // -----------------------------------------
        // ① Normal Talk (Input & Output Calculation)
        // -----------------------------------------
        // ペルソナ設定による恒常的な入力トークン
        const personaChars = parseFloat(personaCharsInput.value) || 0;
        const personaTokens = Math.ceil(personaChars * tokenMultiplier);
        personaTokensEl.textContent = formatNumber(personaTokens);

        // 出力側のトークンと料金
        const normalChars = parseFloat(normalCharsInput.value) || 0;
        const normalTokens = Math.ceil(normalChars * tokenMultiplier);

        // 入力料金 (ペルソナ)
        const personaInputCost = (personaTokens / 1_000_000) * rates.input * exchangeRate;
        // 出力料金
        const normalOutputCost = (normalTokens / 1_000_000) * rates.output * exchangeRate;

        // 合算コスト（1回のやり取りあたり）
        const normalTotalCost = personaInputCost + normalOutputCost;

        normalTokensEl.textContent = formatNumber(normalTokens);
        normalCostEl.textContent = formatNumber(normalTotalCost, 2);

        // -----------------------------------------
        // ② Cache Storage (Input & Storage)
        // -----------------------------------------
        const cacheChars = parseFloat(cacheCharsInput.value) || 0;
        const actualCacheTokens = Math.ceil(cacheChars * tokenMultiplier);
        let chargedCacheTokens = actualCacheTokens;

        // Enforce minimum 32,768 tokens for cache
        if (cacheChars > 0 && chargedCacheTokens < 32768) {
            chargedCacheTokens = 32768;
        } else if (cacheChars === 0) {
            chargedCacheTokens = 0; // If empty, show 0 instead of base
        }

        const cacheCreationCost = (chargedCacheTokens / 1_000_000) * rates.cacheCreate * exchangeRate;
        const cacheStorageCost = (chargedCacheTokens / 1_000_000) * RATES.cacheStoragePerHour * exchangeRate;

        // Display logic for tokens
        if (cacheChars === 0) {
            cacheTokensEl.innerHTML = formatNumber(32768);
        } else if (actualCacheTokens < 32768) {
            cacheTokensEl.innerHTML = `${formatNumber(actualCacheTokens)} <span style="font-size: 0.8rem; color: var(--danger);">(適用: 32,768)</span>`;
        } else {
            cacheTokensEl.innerHTML = formatNumber(actualCacheTokens);
        }

        cacheCreationCostEl.textContent = formatNumber(cacheCreationCost, 2);
        cacheStorageCostEl.textContent = formatNumber(cacheStorageCost, 2);

        // -----------------------------------------
        // ③ Audio Output
        // -----------------------------------------
        const audioChars = parseFloat(audioCharsInput.value) || 0;
        const audioTokens = Math.ceil(audioChars * tokenMultiplier);
        const audioCost = (audioTokens / 1_000_000) * AUDIO_RATE * exchangeRate;

        audioTokensEl.textContent = formatNumber(audioTokens);
        audioCostEl.textContent = formatNumber(audioCost, 2);

        // -----------------------------------------
        // ④ Daily Output Simulation
        // -----------------------------------------

        // Text part
        const dailyChars = parseFloat(dailyCharsInput.value) || 0;
        const dailyCount = parseFloat(dailyCountInput.value) || 0;

        const totalDailyTextChars = dailyChars * dailyCount;
        const dailyTextTokens = Math.ceil(totalDailyTextChars * tokenMultiplier);
        const dailyTextCost = (dailyTextTokens / 1_000_000) * rates.output * exchangeRate;

        dailyTextTokensEl.textContent = formatNumber(dailyTextTokens);
        dailyTextCostEl.textContent = formatNumber(dailyTextCost, 2);

        // Audio part
        const dailyAudioCount = parseFloat(dailyAudioCountInput.value) || 0;
        const totalDailyAudioChars = audioChars * dailyAudioCount; // reusing audioChars from section 3
        const dailyAudioTokens = Math.ceil(totalDailyAudioChars * tokenMultiplier);
        const dailyAudioCost = (dailyAudioTokens / 1_000_000) * AUDIO_RATE * exchangeRate;

        dailyAudioTokensEl.textContent = formatNumber(dailyAudioTokens);
        dailyAudioCostEl.textContent = formatNumber(dailyAudioCost, 2);

        // Total Daily Output (Text + Audio)
        const dailyTotalCost = dailyTextCost + dailyAudioCost;
        const dailyTotalTokens = dailyTextTokens + dailyAudioTokens;

        dailyTotalTokensEl.textContent = formatNumber(dailyTotalTokens);
        dailyTotalCostEl.textContent = formatNumber(dailyTotalCost, 2);

        // Grand Total including Cache Creation
        const dailyGrandTokens = dailyTotalTokens + chargedCacheTokens;
        const dailyGrandCost = dailyTotalCost + cacheCreationCost;

        dailyGrandTokensEl.textContent = formatNumber(dailyGrandTokens);
        dailyGrandCostEl.textContent = formatNumber(dailyGrandCost, 2);

        // Mirror the cache storage cost for reference at the bottom
        dailyCacheStorageCostEl.textContent = formatNumber(cacheStorageCost, 2);
    };

    // Attach Event Listeners
    const allInputs = [
        exchangeRateInput, tokenMultiplierInput, personaCharsInput,
        normalCharsInput, cacheCharsInput, audioCharsInput,
        dailyCharsInput, dailyCountInput, dailyAudioCountInput
    ];

    allInputs.forEach(input => {
        input.addEventListener('input', calculateAll);
    });

    tierInputs.forEach(input => {
        input.addEventListener('change', calculateAll);
    });

    // Initial calculation
    calculateAll();
});

// PWA Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

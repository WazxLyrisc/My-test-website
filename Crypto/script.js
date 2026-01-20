// Dữ liệu crypto
        const cryptoData = [
            { id: 'BTC', name: 'Bitcoin', icon: '₿', price: 95420, change: 2.34 },
            { id: 'ETH', name: 'Ethereum', icon: 'Ξ', price: 3456, change: 1.87 },
            { id: 'BNB', name: 'Binance Coin', icon: '🔶', price: 612, change: -0.45 },
            { id: 'SOL', name: 'Solana', icon: '◎', price: 168, change: 5.23 },
            { id: 'XRP', name: 'Ripple', icon: '✕', price: 2.34, change: -1.23 },
            { id: 'ADA', name: 'Cardano', icon: '₳', price: 1.08, change: 3.45 },
            { id: 'DOGE', name: 'Dogecoin', icon: 'Ð', price: 0.34, change: 8.92 },
            { id: 'DOT', name: 'Polkadot', icon: '●', price: 8.45, change: -2.15 }
        ];
        
        let selectedCrypto = cryptoData[0];
        let chart;
        let priceHistory = [];
        
        // Khởi tạo danh sách crypto
        function initCryptoList() {
            const listContainer = document.getElementById('cryptoList');
            cryptoData.forEach((crypto, index) => {
                const item = document.createElement('div');
                item.className = `crypto-item ${index === 0 ? 'active' : ''}`;
                item.onclick = () => selectCrypto(crypto);
                
                const changeClass = crypto.change >= 0 ? 'up' : 'down';
                const changeSymbol = crypto.change >= 0 ? '▲' : '▼';
                
                item.innerHTML = `
                    <div class="crypto-info">
                        <div class="crypto-icon">${crypto.icon}</div>
                        <div>
                            <div class="crypto-name">${crypto.name}</div>
                            <div class="crypto-symbol">${crypto.id}</div>
                        </div>
                    </div>
                    <div class="crypto-price">
                        <div class="price-value">$${crypto.price.toLocaleString()}</div>
                        <div class="price-change ${changeClass}">
                            ${changeSymbol} ${Math.abs(crypto.change)}%
                        </div>
                    </div>
                `;
                
                listContainer.appendChild(item);
            });
        }
        
        // Chọn crypto
        function selectCrypto(crypto) {
            selectedCrypto = crypto;
            document.getElementById('chartTitle').textContent = `${crypto.name} (${crypto.id})`;
            document.getElementById('buyPrice').value = crypto.price;
            document.getElementById('sellPrice').value = crypto.price;
            
            // Cập nhật active state
            document.querySelectorAll('.crypto-item').forEach((item, index) => {
                item.classList.toggle('active', cryptoData[index].id === crypto.id);
            });
            
            // Reset và tạo lịch sử giá mới
            generatePriceHistory();
            updateChart();
        }
        
        // Tạo lịch sử giá
        function generatePriceHistory() {
            priceHistory = [];
            let currentPrice = selectedCrypto.price;
            const volatility = currentPrice * 0.02; // 2% biến động
            
            for (let i = 0; i < 50; i++) {
                const change = (Math.random() - 0.5) * volatility;
                currentPrice += change;
                priceHistory.push(currentPrice);
            }
        }
        
        // Khởi tạo biểu đồ
        function initChart() {
            const ctx = document.getElementById('priceChart').getContext('2d');
            
            chart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: Array.from({ length: 50 }, (_, i) => i),
                    datasets: [{
                        label: 'Giá (USD)',
                        data: priceHistory,
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        borderWidth: 2,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0,
                        pointHoverRadius: 5
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: false,
                            ticks: {
                                callback: function(value) {
                                    return '$' + value.toLocaleString();
                                }
                            }
                        },
                        x: {
                            display: false
                        }
                    }
                }
            });
        }
        
        // Cập nhật biểu đồ
        function updateChart() {
            chart.data.datasets[0].data = priceHistory;
            chart.update();
        }
        
        // Cập nhật giá theo thời gian thực
        function updatePrices() {
            cryptoData.forEach(crypto => {
                const volatility = crypto.price * 0.001; // 0.1% biến động
                const change = (Math.random() - 0.5) * volatility;
                crypto.price += change;
                
                // Cập nhật % thay đổi
                const changePercent = (Math.random() - 0.5) * 0.5;
                crypto.change += changePercent;
            });
            
            // Cập nhật hiển thị
            const items = document.querySelectorAll('.crypto-item');
            items.forEach((item, index) => {
                const crypto = cryptoData[index];
                const priceValue = item.querySelector('.price-value');
                const priceChange = item.querySelector('.price-change');
                
                priceValue.textContent = '$' + crypto.price.toFixed(2);
                
                const changeClass = crypto.change >= 0 ? 'up' : 'down';
                const changeSymbol = crypto.change >= 0 ? '▲' : '▼';
                priceChange.className = `price-change ${changeClass}`;
                priceChange.textContent = `${changeSymbol} ${Math.abs(crypto.change).toFixed(2)}%`;
            });
            
            // Cập nhật giá của crypto được chọn
            if (selectedCrypto) {
                const current = cryptoData.find(c => c.id === selectedCrypto.id);
                document.getElementById('buyPrice').value = current.price.toFixed(2);
                document.getElementById('sellPrice').value = current.price.toFixed(2);
                
                // Cập nhật biểu đồ
                priceHistory.shift();
                priceHistory.push(current.price);
                updateChart();
            }
        }
        
        // Xử lý giao dịch
        function executeTrade(type) {
            const amount = type === 'buy' 
                ? document.getElementById('buyAmount').value 
                : document.getElementById('sellAmount').value;
                
            if (!amount || amount <= 0) {
                alert('Vui lòng nhập số lượng hợp lệ!');
                return;
            }
            
            const total = (amount * selectedCrypto.price).toFixed(2);
            const message = type === 'buy'
                ? `Mua thành công ${amount} ${selectedCrypto.id} với giá $${total}`
                : `Bán thành công ${amount} ${selectedCrypto.id} với giá $${total}`;
                
            alert(message);
            
            // Reset form
            if (type === 'buy') {
                document.getElementById('buyAmount').value = '';
                document.getElementById('buyTotal').value = '';
            } else {
                document.getElementById('sellAmount').value = '';
                document.getElementById('sellTotal').value = '';
            }
        }
        
        // Tính tổng tiền
        document.getElementById('buyAmount').addEventListener('input', function() {
            const total = (this.value * selectedCrypto.price).toFixed(2);
            document.getElementById('buyTotal').value = total;
        });
        
        document.getElementById('sellAmount').addEventListener('input', function() {
            const total = (this.value * selectedCrypto.price).toFixed(2);
            document.getElementById('sellTotal').value = total;
        });
        
        // Khởi tạo
        initCryptoList();
        generatePriceHistory();
        initChart();
        
        // Cập nhật giá mỗi 2 giây
        setInterval(updatePrices, 2000);
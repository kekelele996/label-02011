(function() {
    /**
     * Vue 组件定义
     * 将页面拆分为可复用的组件
     */

    // 商品卡片组件
    const ProductCard = {
        props: ['fruit', 'tag'],
        emits: ['click', 'add-cart'],
        template: `
            <div class="product-card" @click="$emit('click', fruit.id)">
                <div class="product-img">
                    <img :src="fruit.image" :alt="fruit.name" @error="handleImageError">
                    <span v-if="tag" class="product-tag" :class="tag">{{ tag === 'hot' ? '热销' : '新品' }}</span>
                </div>
                <div class="product-info">
                    <h3>{{ fruit.name }}</h3>
                    <div class="product-price">
                        <span class="price">¥{{ fruit.price }}</span>
                        <span class="original" v-if="fruit.originalPrice">¥{{ fruit.originalPrice }}</span>
                    </div>
                    <span v-if="fruit.sales !== undefined" class="sales">已售{{ formatSales(fruit.sales) }}</span>
                    <span v-if="fruit.stock !== undefined" class="stock">库存 {{ fruit.stock }}</span>
                </div>
            </div>
        `,
        methods: {
            formatSales(sales) {
                if (sales >= 10000) return (sales / 10000).toFixed(1) + '万';
                if (sales >= 1000) return (sales / 1000).toFixed(1) + 'k';
                return sales;
            },
            handleImageError(e) {
                e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f0f0f0" width="100" height="100"/><text x="50" y="55" text-anchor="middle" fill="%23999" font-size="14">图片加载失败</text></svg>';
            }
        }
    };

    // 购物车项组件
    const CartItem = {
        props: ['item', 'selected'],
        emits: ['select', 'update-quantity', 'remove', 'view-detail'],
        template: `
            <div class="cart-item">
                <input type="checkbox" :checked="selected" @change="$emit('select', item.id, $event.target.checked)">
                <img :src="item.fruitImage" @click="$emit('view-detail', item.fruitId)" @error="handleImageError">
                <div class="cart-info">
                    <h4 @click="$emit('view-detail', item.fruitId)">{{ item.fruitName }}</h4>
                    <span class="cart-price">¥{{ item.fruitPrice }}</span>
                </div>
                <div class="cart-qty">
                    <button @click="$emit('update-quantity', item.id, item.quantity - 1)">−</button>
                    <span>{{ item.quantity }}</span>
                    <button @click="$emit('update-quantity', item.id, item.quantity + 1)">+</button>
                </div>
                <button class="cart-del" @click="$emit('remove', item.id)">×</button>
            </div>
        `,
        methods: {
            handleImageError(e) {
                e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f0f0f0" width="100" height="100"/><text x="50" y="55" text-anchor="middle" fill="%23999" font-size="12">图片</text></svg>';
            }
        }
    };

    // 订单卡片组件
    const OrderCard = {
        props: ['order'],
        emits: ['pay', 'confirm', 'cancel'],
        template: `
            <div class="order-card">
                <div class="order-header">
                    <span class="order-no">{{ order.orderNo }}</span>
                    <span class="order-status" :class="'s' + order.status">{{ getStatusText(order.status) }}</span>
                </div>
                <div class="order-items">
                    <div class="order-item" v-for="item in order.items" :key="item.id">
                        <img :src="item.fruitImage" @error="handleImageError">
                        <div class="item-info">
                            <span>{{ item.fruitName }}</span>
                            <span>¥{{ item.price }} × {{ item.quantity }}</span>
                        </div>
                        <span>¥{{ item.subtotal }}</span>
                    </div>
                </div>
                <div class="order-footer">
                    <span class="order-total">合计: <strong>¥{{ order.totalAmount }}</strong></span>
                    <div class="order-actions">
                        <button v-if="order.status === 0" class="btn-pay" @click="$emit('pay', order.id)">支付</button>
                        <button v-if="order.status === 0" class="btn-cancel" @click="$emit('cancel', order.id)">取消</button>
                        <button v-if="order.status === 2" class="btn-confirm" @click="$emit('confirm', order.id)">确认收货</button>
                    </div>
                </div>
            </div>
        `,
        methods: {
            getStatusText(status) {
                const statusMap = { 0: '待付款', 1: '待发货', 2: '待收货', 3: '已完成', 4: '已取消' };
                return statusMap[status] || '未知状态';
            },
            handleImageError(e) {
                e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect fill="%23f0f0f0" width="100" height="100"/><text x="50" y="55" text-anchor="middle" fill="%23999" font-size="12">图片</text></svg>';
            }
        }
    };

    // Toast 提示组件
    const ToastMessage = {
        props: ['toast'],
        template: `
            <transition name="toast">
                <div class="toast" :class="toast.type" v-if="toast.show">
                    <span class="toast-icon">{{ toast.type === 'success' ? '✓' : '✕' }}</span>
                    {{ toast.message }}
                </div>
            </transition>
        `
    };

    // 空状态组件
    const EmptyState = {
        props: ['icon', 'message', 'actionText'],
        emits: ['action'],
        template: `
            <div class="empty">
                <span>{{ icon }}</span>
                <p>{{ message }}</p>
                <button v-if="actionText" class="btn-primary" @click="$emit('action')">{{ actionText }}</button>
            </div>
        `
    };

    // 加载状态组件
    const LoadingSpinner = {
        props: ['loading', 'text'],
        template: `
            <div class="loading-overlay" v-if="loading">
                <div class="loading-spinner"></div>
                <p v-if="text">{{ text }}</p>
            </div>
        `
    };

    // 导出组件
    window.AppComponents = {
        ProductCard,
        CartItem,
        OrderCard,
        ToastMessage,
        EmptyState,
        LoadingSpinner
    };
})();

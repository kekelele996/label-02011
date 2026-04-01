const ApiService = {
    async request(url, options = {}, config = {}) {
        const { timeout = AppConfig.REQUEST_TIMEOUT, showError = true, retries = AppConfig.MAX_RETRIES } = config;
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        
        let lastError = null;
        
        for (let attempt = 0; attempt < retries; attempt++) {
            try {
                const response = await fetch(`${AppConfig.API_BASE}${url}`, {
                    headers: { 'Content-Type': 'application/json' },
                    credentials: 'include',
                    signal: controller.signal,
                    ...options
                });
                
                clearTimeout(timeoutId);
                
                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw {
                        type: response.status === 401 ? AppConfig.ErrorTypes.AUTH : AppConfig.ErrorTypes.SERVER,
                        status: response.status,
                        message: errorData.message || `服务器错误 (${response.status})`
                    };
                }
                
                const data = await response.json();
                
                if (data.code === 401) {
                    if (showError) AppUtils.showToast('请先登录', 'error');
                    return data;
                }
                
                return data;
                
            } catch (error) {
                clearTimeout(timeoutId);
                lastError = error;
                
                if (error.name === 'AbortError') {
                    lastError = { type: AppConfig.ErrorTypes.TIMEOUT, message: '请求超时，请检查网络连接' };
                } else if (error.type) {
                    lastError = error;
                } else if (!navigator.onLine) {
                    lastError = { type: AppConfig.ErrorTypes.NETWORK, message: '网络已断开，请检查网络连接' };
                } else {
                    lastError = { type: AppConfig.ErrorTypes.NETWORK, message: '网络错误，请稍后重试' };
                }
                
                if (attempt < retries - 1) {
                    await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
                    continue;
                }
            }
        }
        
        console.error('Request failed:', url, lastError);
        if (showError) {
            AppUtils.showToast(lastError.message || '请求失败', 'error');
        }
        return { code: 500, message: lastError.message, error: lastError };
    },

    category: {
        list() {
            return ApiService.request('/category/list', {}, { showError: false });
        }
    },

    fruit: {
        list(params = {}) {
            const searchParams = new URLSearchParams(params);
            return ApiService.request(`/fruit/list?${searchParams}`);
        },
        hot(limit = 8) {
            return ApiService.request(`/fruit/hot?limit=${limit}`, {}, { showError: false });
        },
        news(limit = 8) {
            return ApiService.request(`/fruit/new?limit=${limit}`, {}, { showError: false });
        },
        detail(id) {
            return ApiService.request(`/fruit/detail/${id}`);
        }
    },

    cart: {
        list() {
            return ApiService.request('/cart/list', {}, { showError: false });
        },
        add(fruitId, quantity = 1) {
            return ApiService.request('/cart/add', {
                method: 'POST',
                body: JSON.stringify({ fruitId, quantity })
            });
        },
        update(id, quantity) {
            return ApiService.request(`/cart/update/${id}`, {
                method: 'PUT',
                body: JSON.stringify({ quantity })
            });
        },
        delete(id) {
            return ApiService.request(`/cart/delete/${id}`, { method: 'DELETE' });
        }
    },

    order: {
        list(status = null) {
            let url = '/order/list';
            if (status !== null) url += `?status=${status}`;
            return ApiService.request(url);
        },
        create(cartIds, orderForm) {
            return ApiService.request('/order/create', {
                method: 'POST',
                body: JSON.stringify({ cartIds, ...orderForm })
            });
        },
        createDirect(fruitId, quantity, orderForm) {
            return ApiService.request('/order/createDirect', {
                method: 'POST',
                body: JSON.stringify({ fruitId, quantity, ...orderForm })
            });
        },
        pay(id) {
            return ApiService.request(`/order/pay/${id}`, { method: 'PUT' });
        },
        confirm(id) {
            return ApiService.request(`/order/confirm/${id}`, { method: 'PUT' });
        },
        cancel(id) {
            return ApiService.request(`/order/cancel/${id}`, { method: 'PUT' });
        }
    },

    user: {
        login(formData) {
            return ApiService.request('/user/login', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
        },
        register(formData) {
            return ApiService.request('/user/register', {
                method: 'POST',
                body: JSON.stringify(formData)
            });
        },
        logout() {
            return ApiService.request('/user/logout', { method: 'POST' }, { showError: false });
        },
        info() {
            return ApiService.request('/user/info', {}, { showError: false });
        },
        update(data) {
            return ApiService.request('/user/update', {
                method: 'PUT',
                body: JSON.stringify(data)
            });
        },
        password(formData) {
            return ApiService.request('/user/password', {
                method: 'PUT',
                body: JSON.stringify(formData)
            });
        }
    }
};

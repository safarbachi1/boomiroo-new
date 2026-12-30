# Use FrankenPHP as the base image
FROM docker.arvancloud.ir/dunglas/frankenphp
# FROM dunglas/frankenphp

# Install PHP extensions
RUN install-php-extensions \
    pcntl \
    intl \
    zip \
    gd \
    curl \
    mbstring \
    xml \
    xsl \
    pdo \
    pdo_mysql \
    pdo_sqlite \
    mysqli \
    exif \
    opcache \
    sockets \
    bcmath \
    dom \
    soap \
    ftp \
    redis

RUN apt-get update
RUN apt-get install -y nano

# Install Redis PHP extension
# RUN pecl install redis && docker-php-ext-enable redis

# Install Node.js (LTS)
RUN curl -fsSL https://deb.nodesource.com/setup_lts.x | bash - \
    && apt-get install -y nodejs

# Set working directory
WORKDIR /app

# Install composer
# RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer

# Install composer
RUN curl -sS https://getcomposer.org/installer | php -- --install-dir=/usr/local/bin --filename=composer && \
    chmod +x /usr/local/bin/composer

# Copy only dependency files first for better caching
COPY . .

RUN mkdir -p bootstrap/cache/ storage/framework/cache/ storage/framework/views/

# Install project dependencies
# RUN composer install --no-interaction --optimize-autoloader --no-dev --no-cache
# RUN npm install && \
#    chmod -R 755 node_modules && \
#   node_modules/.bin/vite build
    
# Build node js assets
# RUN npm run build

# Set permissions
RUN chown -R www-data:www-data /app/storage /app/bootstrap/cache

# PHP configuration
RUN echo "upload_max_filesize = 5G\npost_max_size = 5G\nmax_execution_time = 300\nmemory_limit = 512M" > /usr/local/etc/php/php.ini
RUN sed -i 's/^max_execution_time = .*/max_execution_time = 300/' /usr/local/etc/php/php.ini-production

# Optimize application

# RUN php artisan optimize:clear
# RUN php artisan filament:clear-cached-components
# RUN php artisan icons:cache
# RUN php artisan storage:link

# Cleanup builder tools
# RUN rm -rf node_modules \
#    && apt-get remove -y nodejs \
#   && apt-get autoremove -y \
 #   && apt-get clean

HEALTHCHECK --interval=30s --timeout=10s --start-period=90s --retries=3 \
    CMD curl -f http://localhost:80/admin/citadel_orchestrator || exit 1

EXPOSE 80

# Octane entry point
ENTRYPOINT ["php", "artisan", "octane:start", "--server=frankenphp", "--workers=10", "--task-workers=4", "--max-requests=1000", "--port=80", "--admin-port=9911"]

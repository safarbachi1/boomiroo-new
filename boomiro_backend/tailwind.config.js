import defaultTheme from 'tailwindcss/defaultTheme'

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/**/*.blade.php',
        './resources/**/*.js',
        './resources/**/*.vue',
        './vendor/codewithdennis/filament-simple-alert/resources/**/*.blade.php',
    ],
    theme: {
        container: {
            center: true,
            padding: '2rem',
            screens: {
                '2xl': '1200px',
            },
        },
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                primary: {
                    DEFAULT: '#159d9b',
                    50:  '#ecfafa',
                    100: '#d0f2f1',
                    200: '#a0e4e3',
                    300: '#71d7d5',
                    400: '#41c9c7',
                    500: '#159d9b', // Main
                    600: '#11817f',
                    700: '#0d6664',
                    800: '#094a49',
                    900: '#062f2e',
                    950: '#031817',
                  },
                  
                rum: {
                    DEFAULT: '#6C6489',
                    50: '#FFFFFF',
                    100: '#FFFFFF',
                    200: '#F0EFF3',
                    300: '#D9D7E2',
                    400: '#C3C0D1',
                    500: '#ADA8BF',
                    600: '#9790AE',
                    700: '#81799D',
                    800: '#6C6489',
                    900: '#524C69',
                    950: '#464058'
                }
            }
        }
    },
    plugins: [],
}

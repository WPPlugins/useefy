<?php
/**
 * @package useefy
 * @copyright Copyright (C) uSeefy
 * @license https://www.gnu.org/licenses GNU/GPL
 * @author url: https://useefy.com
 * @author email: hello@useefy.com
 */

/**
 * Plugin Name:       uSeefy
 * Plugin URI:        https://useefy.com
 * Description:       Lightweight WCAG Accessibility Plugin.
 * Version:           1.0.0
 * Author:            uSeefy
 * Author URI:        https://useefy.com/
 * License:           GPL-2.0+
 * License URI:       http://www.gnu.org/licenses/gpl-2.0.txt
 * Text Domain:       useefy
 * Domain Path:       /languages
 */

defined('ABSPATH') or die;

const USEEFY_VERSION = '1.0.0';

/**
 * Register privacy policy helper text in WordPress Privacy Policy tool.
 *
 * @return void
 */

if ( file_exists( __DIR__ . '/vendor/autoload.php' ) ) {
    require_once __DIR__ . '/vendor/autoload.php';
}

if ( ! function_exists( 'new_cmb2_box' ) ) {
    if ( file_exists( __DIR__ . '/vendor/cmb2/cmb2/init.php' ) ) {
        require_once __DIR__ . '/vendor/cmb2/cmb2/init.php';
    } elseif ( file_exists( __DIR__ . '/vendor/cmb2/init.php' ) ) {
        require_once __DIR__ . '/vendor/cmb2/init.php';
    }
}

function useefy_enqueue_assets() {
    wp_enqueue_style( 'useefy-style', plugins_url( 'assets/css/usf.css', __FILE__ ), array(), USEEFY_VERSION );
    wp_enqueue_script( 'useefy-script', plugins_url( 'assets/js/usf.js', __FILE__ ), array(), USEEFY_VERSION, true );
    wp_set_script_translations( 'useefy-script', 'useefy', plugin_dir_path( __FILE__ ) . 'languages' );
}
add_action( 'wp_enqueue_scripts', 'useefy_enqueue_assets' );

function useefy_enqueue_admin_assets() {
    // Menu icon styling must be available on all admin screens.
    wp_enqueue_style( 'useefy-admin-style', plugins_url( 'assets/css/usf-admin-wp.css', __FILE__ ), array(), USEEFY_VERSION );

    // phpcs:disable WordPress.Security.NonceVerification.Recommended -- Read-only admin page check.
    $is_useefy_settings_page = (
        isset($_GET['page']) &&
        sanitize_key((string) $_GET['page']) === 'useefy-settings'
    );
    // phpcs:enable WordPress.Security.NonceVerification.Recommended

    if (!$is_useefy_settings_page) {
        return;
    }

    wp_enqueue_script( 'useefy-admin-script', plugins_url( 'assets/js/usf-admin.wp.js', __FILE__ ), array(), USEEFY_VERSION, true );
}
add_action( 'admin_enqueue_scripts', 'useefy_enqueue_admin_assets' );

function useefy_load_admin_options() {
    if ( is_admin() ) {
        require_once plugin_dir_path( __FILE__ ) . 'includes/options.php';
    }
}
add_action( 'plugins_loaded', 'useefy_load_admin_options' );

require_once plugin_dir_path( __FILE__ ) . 'includes/class-usf.php';

if( ! is_admin() ) {
    function useefy_render_widget_once() {
        static $rendered = false;
        if ($rendered) {
            return;
        }
        $rendered = true;
        include plugin_dir_path( __FILE__ ) . 'tmpl/default.php';
    }
    add_action( 'wp_body_open', 'useefy_render_widget_once' );

    function useefy_render_widget_fallback() {
        if (did_action('wp_body_open')) {
            return;
        }
        useefy_render_widget_once();
    }
    add_action( 'wp_footer', 'useefy_render_widget_fallback', 1 );

}

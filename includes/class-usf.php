<?php

defined('ABSPATH') or die;

if ( ! class_exists( 'Useefy_Usf' ) ) {
    class Useefy_Usf {
        public static function getParam( $key = '', $default = false ) {
            if ( function_exists( 'cmb2_get_option' ) ) {
                return cmb2_get_option( 'useefy-settings', $key, $default );
            }
            return $default;
        }
    }
}

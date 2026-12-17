<?php
/**
 * Plugin uninstall cleanup.
 *
 * @package useefy
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

delete_option( 'useefy-settings' );
delete_transient( 'useefy_update_data' );
delete_site_transient( 'useefy_update_data' );

<?php
/**
 * Main plugin bootstrap file for GSlider Blocks.
 *
 * Initializes all plugin services including assets, blocks,
 * fonts, styles, SVG support, and text domain loading.
 *
 * @package GSlider
 * @since   1.0.0
 */

namespace GSlider;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;
use GSlider\Classes\StyleGenerator;
use GSlider\Assets\FrontendAssets;
use GSlider\Assets\AdminAssets;
use GSlider\Classes\RegistrationBlocks;
use GSlider\Classes\RegistrationCategory;
use GSlider\Classes\RegistrationPatterns;
use GSlider\Classes\FontLoader;
use GSlider\Classes\SupportSVG;
use GSlider\Utils\Utils;
use GSlider\RestApi\BlocksController;
use GSlider\RestApi\QueryManager;
use GSlider\Admin\Dashboard;
use GSlider\Admin\DashboardController;
use GSlider\Admin\SvgUploadScanner;
use GSlider\Blocks\Testimonial\RatingLabel;
use GSlider\Blocks\ProductCarousel\ProductQuickView;
use GSlider\Blocks\ProductCarousel\RecentlyViewed;
use GSlider\Query\ProductQueryCache;
use GSlider\Blocks\ProductCarousel\ProductCardsRoute;
use GSlider\Blocks\ProductCarousel\ProductSliderPreview;
use GSlider\Blocks\ProductCarousel\ProductRestQuery;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( Plugin::class, false ) ) {

	/**
	 * Main plugin class for GSlider Blocks.
	 *
	 * Acts as the central bootstrap, initializing all plugin
	 * components on the plugins_loaded hook.
	 *
	 * @since 1.0.0
	 */
	class Plugin {

		use SingletonTrait;

		/**
		 * Core service classes implementing Registrable.
		 *
		 * @since 1.1.9
		 *
		 * @var array<class-string<Registrable>>
		 */
		private $services = [
			StyleGenerator::class,
			FrontendAssets::class,
			AdminAssets::class,
			RegistrationBlocks::class,
			RegistrationCategory::class,
			RegistrationPatterns::class,
			FontLoader::class,
			Utils::class,
			BlocksController::class,
			QueryManager::class,
			Dashboard::class,
			DashboardController::class,
			SvgUploadScanner::class,
			RatingLabel::class,
			ProductQuickView::class,
			RecentlyViewed::class,
			ProductQueryCache::class,
			ProductCardsRoute::class,
			ProductSliderPreview::class,
			ProductRestQuery::class,
		];

		/**
		 * Sets up core plugin hooks.
		 *
		 * Registers the plugins_loaded action for component initialization.
		 * Translation loading is handled automatically by WordPress for
		 * plugins hosted on WordPress.org (since WordPress 4.6).
		 *
		 * @since 1.0.0
		 */
		private function __construct() {
			add_action( 'plugins_loaded', [ $this, 'plugins_loaded' ] );
		}

		/**
		 * Initializes all plugin components.
		 *
		 * Registers style generation, frontend and admin assets,
		 * block registration, block categories, font loading,
		 * analytics tracking, and SVG support (admin only).
		 *
		 * @since 1.0.0
		 *
		 * @return void
		 */
		public function plugins_loaded() {
			foreach ( $this->services as $service_class ) {
				$service_class::getInstance()->register();
			}

			// SVG uploads are allowed, and checked, in wp-admin only. Outside it this
			// plugin does not allow SVG, so an SVG uploaded there (REST API, front end)
			// was allowed by another plugin or the theme and is left to it.
			if ( is_admin() ) {
				SupportSVG::getInstance()->register();
			}
		}

	}

}

Plugin::getInstance();

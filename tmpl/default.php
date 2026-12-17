<?php
/**
 * @package uSeefy
 * @copyright Copyright (C) uSeefy.
 * @license https://www.gnu.org/licenses GNU/GPL
 * @author url: https://useefy.com
 * @author email: hello@useefy.com
 */

defined('ABSPATH') or die;

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals -- Template-scoped variables.
$usfClass = 'Useefy_Usf';

$theme = $usfClass::getParam('theme', 'dark-mode');
$fontLoad = 0;
$fontFamily = '';
$positionDesktop = 'right-top';
$positionTablet = 'right-top';
$positionMobile = 'right-top';
$lightContrast = 0;
$darkContrast = 0;
$lowSaturation = $usfClass::getParam('low-saturation', 1);
$highSaturation = $usfClass::getParam('high-saturation', 1);
$monochrome = $usfClass::getParam('monochrome', 1);
$invertColors = $usfClass::getParam('invert-colors', 1);
$highlightHeadings = $usfClass::getParam('highlight-headings', 1);
$highlightLinks = $usfClass::getParam('highlight-links', 1);
$textToSpeech = 0;
$readingMask = 0;
$bigCursor = $usfClass::getParam('big-cursor', 1);
$hideImages = $usfClass::getParam('hide-images', 1);
$textSize = $usfClass::getParam('text-size', 1);
$letterSpacing = $usfClass::getParam('letter-spacing', 1);
$wordSpacing = $usfClass::getParam('word-spacing', 1);
$statement = 0;
$statementUrl = '';
$poweredBy = $usfClass::getParam('powered-by', 0);
// phpcs:enable WordPress.NamingConventions.PrefixAllGlobals

?>

<section class='usf usf--<?php echo esc_attr( $theme ); ?>'
         aria-label='<?php echo esc_attr( __( 'uSeefy - accessibility tools', 'useefy' ) ); ?>'
>
    <div class='usf-position
        usf-position--desktop-<?php echo esc_attr( $positionDesktop ); ?>
        usf-position--tablet-<?php echo esc_attr( $positionTablet ); ?>
        usf-position--mobile-<?php echo esc_attr( $positionMobile ); ?>'>
        <button type="button" class='usf-toggle usf-toggle--open usf-btn__icon usf-btn__icon--open'
                aria-label='<?php echo esc_attr__( 'Open accessibility tools', 'useefy' ); ?>'></button>
    </div>

    <div class='usf-sidebar' role='dialog' aria-labelledby='usf-sidebar-title' aria-modal='true' tabindex='-1'>
        <div class='usf-sidebar__header'>
            <h2 id='usf-sidebar-title' class='usf-sidebar__heading'><?php echo esc_html__( 'uSeefy - accessibility tools', 'useefy' ); ?></h2>
            <button type="button" class='usf-toggle usf-toggle--close'
                    aria-label='<?php echo esc_attr__( 'Close accessibility tools', 'useefy' ); ?>'>
                <span class='usf-toggle--close__line'></span>
                <span class='usf-toggle--close__line'></span>
            </button>
        </div>

        <div class='usf-sidebar__body'>
            <div class='usf-sidebar__body-top'>

                <?php if ( $lightContrast == 1 || $darkContrast == 1 || $lowSaturation == 1 || $highSaturation == 1 || $monochrome == 1 || $invertColors == 1 ) : ?>
                    <div class='usf-group'>
                        <h3 id='usf-group-theme-mode' class='usf-group__heading'><?php echo esc_html__( 'Theme mode', 'useefy' ); ?></h3>

                        <ul class='usf-group__buttons usf-group__buttons--one-option' aria-labelledby='usf-group-theme-mode' role='radiogroup'>


                            <?php if ( $lowSaturation == 1 ) : ?>
                                <li role="none">
                                    <button
                                            type="button"
                                            id='usf--low-saturation'
                                            class='usf-btn usf-btn__icon usf-btn__icon--low-saturation'
                                            role='radio'>
                                        <?php echo esc_html__( 'Low saturation', 'useefy' ); ?>
                                    </button>
                                </li>
                            <?php endif; ?>

                            <?php if ( $highSaturation == 1 ) : ?>
                                <li role="none">
                                    <button
                                            type="button"
                                            id='usf--high-saturation'
                                            class='usf-btn usf-btn__icon usf-btn__icon--high-saturation'
                                            role='radio'>
                                        <?php echo esc_html__( 'High saturation', 'useefy' ); ?>
                                    </button>
                                </li>
                            <?php endif; ?>

                            <?php if ( $monochrome == 1 ) : ?>
                                <li role="none">
                                    <button
                                            type="button"
                                            id='usf--monochrome'
                                            class='usf-btn usf-btn__icon usf-btn__icon--monochrome'
                                            role='radio'>
                                        <?php echo esc_html__( 'Monochrome', 'useefy' ); ?>
                                    </button>
                                </li>
                            <?php endif; ?>

                            <?php if ( $invertColors == 1 ) : ?>
                                <li role="none">
                                    <button
                                            type="button"
                                            id='usf--invert-colors'
                                            class='usf-btn usf-btn__icon usf-btn__icon--invert-colors'
                                            role='radio'>
                                        <?php echo esc_html__( 'Invert colors', 'useefy' ); ?>
                                    </button>
                                </li>
                            <?php endif; ?>
                        </ul>
                    </div>
                <?php endif; ?>

                <?php if ( $highlightHeadings == 1 || $highlightLinks == 1 || $textToSpeech == 1 || $readingMask == 1 || $bigCursor == 1 || $hideImages == 1 ) : ?>
                    <div class='usf-group'>
                        <h3 id='usf-group-readability' class='usf-group__heading'><?php echo esc_html__( 'Readability options', 'useefy' ); ?></h3>

                        <ul class='usf-group__buttons usf-group__buttons--many-options' aria-labelledby='usf-group-readability' role='group'>
                            <?php if ( $highlightHeadings == 1 ) : ?>
                                <li role="none">
                                    <button
                                            type="button"
                                            id='usf--highlight-headings'
                                            class='usf-btn usf-btn__icon usf-btn__icon--highlight-headings'>
                                        <?php echo esc_html__( 'Highlight headings', 'useefy' ); ?>
                                    </button>
                                </li>
                            <?php endif; ?>

                            <?php if ( $highlightLinks == 1 ) : ?>
                                <li role="none">
                                    <button
                                            type="button"
                                            id='usf--highlight-links'
                                            class='usf-btn usf-btn__icon usf-btn__icon--highlight-links'>
                                        <?php echo esc_html__( 'Highlight links', 'useefy' ); ?>
                                    </button>
                                </li>
                            <?php endif; ?>



                            <?php if ( $bigCursor == 1 ) : ?>
                                <li role="none" class="usf-hidden--medium">
                                    <button
                                            type="button"
                                            id='usf--big-cursor'
                                            class='usf-btn usf-btn__icon usf-btn__icon--big-cursor'>
                                        <?php echo esc_html__( 'Big cursor', 'useefy' ); ?>
                                    </button>
                                </li>
                            <?php endif; ?>

                            <?php if ( $hideImages == 1 ) : ?>
                                <li role="none">
                                    <button
                                            type="button"
                                            id='usf--hide-images'
                                            class='usf-btn usf-btn__icon usf-btn__icon--hide-images'>
                                        <?php echo esc_html__( 'Hide images', 'useefy' ); ?>
                                    </button>
                                </li>
                            <?php endif; ?>
                        </ul>
                    </div>
                <?php endif; ?>

                <?php if ( $textSize == 1 ) : ?>
                    <div class='usf-group'>
                        <h3 id='usf-group-text-size' class='usf-group__heading'><?php echo esc_html__( 'Text size', 'useefy' ); ?></h3>
                        <ul class='usf-group__buttons usf-group__buttons--size usf-group__buttons--one-option' aria-labelledby='usf-group-text-size' role='radiogroup'>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--text-size-s'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'S', 'useefy' ); ?>
                                </button>
                            </li>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--text-size-m'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'M', 'useefy' ); ?>
                                </button>
                            </li>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--text-size-l'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'L', 'useefy' ); ?>
                                </button>
                            </li>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--text-size-xl'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'XL', 'useefy' ); ?>
                                </button>
                            </li>
                        </ul>
                    </div>
                <?php endif; ?>

                <?php if ( $letterSpacing == 1 ) : ?>
                    <div class='usf-group'>
                        <h3 id='usf-group-letter-spacing' class='usf-group__heading'><?php echo esc_html__( 'Letter spacing', 'useefy' ); ?></h3>
                        <ul class='usf-group__buttons usf-group__buttons--size usf-group__buttons--one-option' aria-labelledby='usf-group-letter-spacing' role='radiogroup'>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--letter-spacing-s'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'S', 'useefy' ); ?>
                                </button>
                            </li>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--letter-spacing-m'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'M', 'useefy' ); ?>
                                </button>
                            </li>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--letter-spacing-l'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'L', 'useefy' ); ?>
                                </button>
                            </li>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--letter-spacing-xl'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'XL', 'useefy' ); ?>
                                </button>
                            </li>
                        </ul>
                    </div>
                <?php endif; ?>

                <?php if ( $wordSpacing == 1 ) : ?>
                    <div class='usf-group'>
                        <h3 id='usf-group-word-spacing' class='usf-group__heading'><?php echo esc_html__( 'Word spacing', 'useefy' ); ?></h3>
                        <ul class='usf-group__buttons usf-group__buttons--size usf-group__buttons--one-option' aria-labelledby='usf-group-word-spacing' role='radiogroup'>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--word-spacing-s'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'S', 'useefy' ); ?>
                                </button>
                            </li>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--word-spacing-m'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'M', 'useefy' ); ?>
                                </button>
                            </li>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--word-spacing-l'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'L', 'useefy' ); ?>
                                </button>
                            </li>
                            <li role="none">
                                <button
                                        type="button"
                                        id='usf--word-spacing-xl'
                                        class='usf-btn'
                                        role='radio'>
                                    <?php echo esc_html__( 'XL', 'useefy' ); ?>
                                </button>
                            </li>
                        </ul>
                    </div>
                <?php endif; ?>

                <div class='usf-group'>
                    <button
                            type="button"
                            id='usf-reset'
                            class='usf-reset'>
                        <?php echo esc_html__( 'Reset', 'useefy' ); ?>
                    </button>
                </div>

            </div>

            <?php if ( $poweredBy == 1 ) : ?>
                <div class='usf-sidebar__body-bottom'>
                    <div>
                        <span><?php echo esc_html__( 'Powered by ', 'useefy' ); ?></span>
                        <a href="https://useefy.com?utm_source=<?php echo 'wp-widget'; ?>" class="usf-link"><?php echo esc_html__( 'uSeefy', 'useefy' ); ?></a>
                    </div>
                </div>
            <?php endif; ?>

        </div>
    </div>
</section>
<?php
/**
 * WPArt Studio "Buy this template" enquiry endpoint (lives next to index.html).
 * Emails the popup form from /studio to $TO. The form is short: name and WhatsApp number are required, email
 * and message are optional (older, longer submissions with budget/timeline/etc. are still shown if sent). Same spam protection as the other forms:
 * honeypot, minimum fill time, per-IP rate limit, validation, header-injection and link checks.
 */
@ini_set( 'display_errors', '0' );
ob_start();

$TO   = 'mule.hemant@gmail.com';
$FROM = 'noreply@wpart.co.in'; // must be an address on your own domain so mail isn't rejected

function reply( $ok, $message = '', $status = 200 ) {
	while ( ob_get_level() ) { ob_end_clean(); }
	header( 'Content-Type: application/json; charset=utf-8' );
	header( 'Cache-Control: no-store' );
	http_response_code( $status );
	echo json_encode( array( 'ok' => $ok, 'message' => $message ) );
	exit;
}

if ( 'POST' !== ( $_SERVER['REQUEST_METHOD'] ?? '' ) ) {
	reply( false, 'Method not allowed.', 405 );
}

$p = json_decode( file_get_contents( 'php://input' ), true );
if ( ! is_array( $p ) ) {
	$p = $_POST;
}

if ( ! empty( $p['website'] ) ) {
	reply( true ); // honeypot
}
// Time trap: only 2 fields to fill (name + WhatsApp), so a person with autofill can be quick.
// The browser waits until this time has passed before sending (src/lib/wp.js), so only bots see this error.
if ( (int) ( $p['elapsed'] ?? 0 ) < 2000 ) {
	reply( false, 'Please take a moment to complete the form and try again.', 400 );
}

$ip   = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$file = sys_get_temp_dir() . '/wpart_site_' . md5( $ip );
$now  = time();
$hits = array();
if ( is_readable( $file ) ) {
	$hits = array_filter( array_map( 'intval', explode( ',', (string) file_get_contents( $file ) ) ), function ( $t ) use ( $now ) {
		return $t > $now - 3600;
	} );
}
if ( count( $hits ) >= 5 ) {
	reply( false, 'Too many requests from your connection. Please try again later.', 429 );
}

$clean = function ( $v, $max ) { return substr( trim( strip_tags( (string) $v ) ), 0, $max ); };
$f = array(
	'reference'   => $clean( $p['reference'] ?? '', 80 ),
	'name'        => $clean( $p['name'] ?? '', 100 ),
	'email'       => trim( (string) ( $p['email'] ?? '' ) ),
	'phone'       => $clean( $p['phone'] ?? '', 30 ),
	'company'     => $clean( $p['company'] ?? '', 120 ),
	'location'    => $clean( $p['location'] ?? '', 100 ),
	'contactPref' => $clean( $p['contactPref'] ?? '', 20 ),
	'industry'    => $clean( $p['industry'] ?? '', 100 ),
	'pages'       => $clean( $p['pages'] ?? '', 30 ),
	'currentSite' => $clean( $p['currentSite'] ?? '', 200 ),
	'domain'      => $clean( $p['domain'] ?? '', 60 ),
	'budget'      => $clean( $p['budget'] ?? '', 40 ),
	'timeline'    => $clean( $p['timeline'] ?? '', 40 ),
	'content'     => $clean( $p['content'] ?? '', 80 ),
	'delivery'    => $clean( $p['delivery'] ?? '', 60 ),
	'message'     => $clean( $p['message'] ?? '', 3000 ),
);
$features = array();
if ( is_array( $p['features'] ?? null ) ) {
	foreach ( array_slice( $p['features'], 0, 20 ) as $x ) {
		$x = $clean( $x, 60 );
		if ( '' !== $x ) { $features[] = $x; }
	}
}

if ( '' === $f['name'] || strlen( preg_replace( '~\D~', '', $f['phone'] ) ) < 7 ) {
	reply( false, 'Please enter your name and WhatsApp number.', 400 );
}
if ( '' !== $f['email'] && ! filter_var( $f['email'], FILTER_VALIDATE_EMAIL ) ) {
	reply( false, 'Please check your email address.', 400 );
}
if ( empty( $p['consent'] ) ) {
	reply( false, 'Please agree to be contacted about this enquiry.', 400 );
}
$single = $f;
unset( $single['message'] );
if ( preg_match( '~[\r\n]~', implode( '', $single ) . implode( '', $features ) ) ) {
	reply( false, 'Invalid details.', 400 );
}
if ( preg_match_all( '~https?://|www\.~i', $f['message'] ) > 2 ) {
	reply( false, 'Your message looks like spam. Please remove extra links.', 400 );
}

date_default_timezone_set( 'Asia/Kolkata' );
$h    = function ( $v ) { return htmlspecialchars( (string) $v, ENT_QUOTES, 'UTF-8' ); };
$when = date( 'd M Y, h:i A' ) . ' IST';

// WhatsApp chat link for the visitor's number. A 10-digit number (or 0 + 10 digits) is taken as Indian (+91).
$wa = preg_replace( '~\D~', '', $f['phone'] );
if ( 11 === strlen( $wa ) && '0' === $wa[0] ) { $wa = substr( $wa, 1 ); }
if ( 10 === strlen( $wa ) ) { $wa = '91' . $wa; }
$waLink = 'https://wa.me/' . $wa . '?text=' . rawurlencode( 'Hi ' . $f['name'] . ', this is WPArt about your website template request.' );

// Grouped rows for the email: section => [label => value]
$sections = array(
	'Contact details' => array(
		'Name' => $f['name'], 'Email' => $f['email'], 'Phone' => $f['phone'], 'Business' => $f['company'],
		'Location' => $f['location'], 'Contact by' => $f['contactPref'],
	),
	'Project' => array(
		'Wants a site like' => $f['reference'], 'Industry' => $f['industry'], 'Pages' => $f['pages'],
		'Features' => implode( ', ', $features ), 'Current website' => $f['currentSite'], 'Domain & hosting' => $f['domain'],
	),
	'Budget & timeline' => array( 'Budget' => $f['budget'], 'Timeline' => $f['timeline'] ),
	'Content' => array( 'Content' => $f['content'], 'Will send it by' => $f['delivery'] ),
);

$text = "New website enquiry (WPArt Studio)\n";
$rows = '';
foreach ( $sections as $title => $items ) {
	$items = array_filter( $items, function ( $v ) { return '' !== trim( $v ); } );
	if ( ! $items ) { continue; }
	$text .= "\n== $title ==\n";
	$rows .= '<tr><td colspan="2" style="padding:18px 0 6px;color:#c026d3;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.5px;">' . $h( $title ) . '</td></tr>';
	foreach ( $items as $label => $val ) {
		$text .= "$label: $val\n";
		$rows .= '<tr><td style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#64748b;font-size:13px;width:140px;vertical-align:top;">' . $h( $label ) . '</td>'
			. '<td style="padding:8px 0;border-bottom:1px solid #f1f5f9;color:#0f172a;font-size:14px;font-weight:600;">' . $h( $val ) . '</td></tr>';
	}
}
if ( '' !== $f['message'] ) {
	$text .= "\n== Message ==\n" . $f['message'] . "\n";
}
$text .= "\nWhatsApp: $waLink\nTime: $when\nIP: $ip";

$msgHtml = '' === $f['message'] ? '' : '<p style="margin:18px 0 0;padding:14px;background:#f8fafc;border-radius:10px;color:#334155;font-size:14px;line-height:1.6;white-space:pre-wrap;">' . $h( $f['message'] ) . '</p>';
$heading = $f['reference'] ? 'Wants the ' . $f['reference'] . ' template' : 'New website enquiry';
$sub     = implode( ' · ', array_filter( array( $f['budget'], $f['timeline'] ), 'strlen' ) );
$html = '<!doctype html><html><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;">'
	. '<div style="max-width:600px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;">'
	. '<div style="padding:22px 28px;background:linear-gradient(90deg,#7c3aed,#d946ef,#fb9133);color:#fff;"><div style="font-size:12px;opacity:.9;">WPArt Studio enquiry</div>'
	. '<div style="font-size:20px;font-weight:700;margin-top:2px;">' . $h( $heading ) . '</div>'
	. ( '' === $sub ? '' : '<div style="font-size:13px;margin-top:6px;opacity:.95;">' . $h( $sub ) . '</div>' ) . '</div>'
	. '<div style="padding:8px 28px 22px;"><table style="width:100%;border-collapse:collapse;">' . $rows . '</table>' . $msgHtml
	. '<p style="margin:20px 0 0;"><a href="' . $h( $waLink ) . '" style="display:inline-block;padding:12px 22px;background:#25d366;color:#fff;border-radius:10px;font-size:14px;font-weight:700;text-decoration:none;">WhatsApp ' . $h( $f['name'] ) . '</a>'
	. ( '' === $f['email'] ? '' : ' &nbsp;<a href="mailto:' . $h( $f['email'] ) . '?subject=' . rawurlencode( 'Your website enquiry with WPArt' ) . '" style="display:inline-block;padding:12px 22px;background:#fb9133;color:#fff;border-radius:10px;font-size:14px;font-weight:700;text-decoration:none;">Email ' . $h( $f['name'] ) . '</a>' ) . '</p>'
	. '<p style="margin:18px 0 0;color:#94a3b8;font-size:12px;">' . $h( $when ) . ' · IP ' . $h( $ip ) . '</p></div></div></body></html>';

$boundary = 'wp' . md5( uniqid( '', true ) );
$headers  = "From: WPArt Website <$FROM>\r\n" . ( '' === $f['email'] ? '' : "Reply-To: {$f['name']} <{$f['email']}>\r\n" ) . "MIME-Version: 1.0\r\n"
	. "Content-Type: multipart/alternative; boundary=\"$boundary\"\r\n";
$body     = "--$boundary\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split( base64_encode( $text ) )
	. "--$boundary\r\nContent-Type: text/html; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n" . chunk_split( base64_encode( $html ) )
	. "--$boundary--";
$subject  = '=?UTF-8?B?' . base64_encode( 'Template request from ' . $f['name'] . ( $f['reference'] ? ' (' . $f['reference'] . ')' : '' ) ) . '?=';

if ( ! @mail( $TO, $subject, $body, $headers, '-f' . $FROM ) && ! @mail( $TO, $subject, $body, $headers ) ) {
	error_log( 'WPArt website enquiry: mail() failed for ' . $f['phone'] );
	reply( false, 'Sorry, your request could not be sent. Please message us on WhatsApp instead.', 500 );
}

$hits[] = $now;
@file_put_contents( $file, implode( ',', $hits ) );
reply( true );

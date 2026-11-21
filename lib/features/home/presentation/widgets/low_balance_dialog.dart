import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'paywall_dialog.dart';

/// Shown when the token balance is below the cost of a generation: either
/// when the user taps an action they cannot afford ([needed] = its cost), or
/// right after a result used up the last token.
///
/// Opens the token packs screen with an "out of tokens" header, so the
/// user can pick and buy a pack in one step. [source] tags `paywall_view`.
class LowBalanceDialog {
  LowBalanceDialog._();

  static Future<void> show(
    BuildContext context, {
    required String source,
    double? needed,
  }) {
    HapticFeedback.mediumImpact();
    return PaywallDialog.show(
      context,
      outOfTokens: true,
      needed: needed,
      source: source,
    );
  }
}

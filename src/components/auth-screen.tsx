import { Link, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useState } from "react";
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const colors = {
  background: "#FFFFFF",
  text: "#101010",
  muted: "#606373",
  placeholder: "#757888",
  border: "#D5D4D8",
  action: "#161616",
  link: "#4946A8",
  secondary: "#EEEEEE",
  error: "#A92F3D",
};

const notices = {
  country: {
    title: "Country code",
    message: "Nigeria (+234)",
  },
  help: {
    title: "Trouble signing in?",
    message: "Check that you’re using the phone number associated with your account. If you need help, contact your care team.",
  },
  privacy: {
    title: "Privacy notice",
    message: "The Adhera privacy notice is currently unavailable.",
  },
  terms: {
    title: "Terms of use",
    message: "The Adhera terms of use are currently unavailable.",
  },
  verification: {
    title: "Verification unavailable",
    message: "Adhera can’t send a verification code in this build.",
  },
};

type Notice = keyof typeof notices;

export function AuthScreen({ mode }: { mode: "sign-in" | "sign-up" }) {
  const isSignUp = mode === "sign-up";
  const title = isSignUp ? "Sign up" : "Sign in";
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState<Notice | null>(null);
  const activeNotice = notice ? notices[notice] : null;
  const canGoBack = isSignUp || router.canGoBack();

  function openNotice(nextNotice: Notice) {
    Keyboard.dismiss();
    setNotice(nextNotice);
  }

  function goBack() {
    if (router.canGoBack()) {
      router.back();
    } else if (isSignUp) {
      router.replace("/");
    }
  }

  function continueWithPhone() {
    if (isSignUp && (!firstName.trim() || !lastName.trim())) {
      setError("Enter your first and last name.");
      return;
    }

    const digits = phone.replace(/[\s().-]/g, "");
    if (!/^(?:\+?234)?0?[1-9]\d{9}$/.test(digits)) {
      setError("Enter a valid Nigerian phone number.");
      return;
    }

    setError("");
    openNotice("verification");
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.headerTitle}>{title}</Text>
            <Pressable
              accessibilityLabel="Go back"
              accessibilityRole="button"
              accessibilityState={{ disabled: !canGoBack }}
              disabled={!canGoBack}
              hitSlop={4}
              onPress={goBack}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            >
              <View style={[styles.chevron, styles.backChevron]} />
            </Pressable>
          </View>

          <View style={[styles.intro, isSignUp && styles.signUpIntro]}>
            <Text accessibilityRole="header" style={[styles.heading, isSignUp && styles.signUpHeading]}>
              {isSignUp ? "Let's get your account set up." : "Welcome back."}
            </Text>
            <Text style={[styles.lead, isSignUp && styles.signUpLead]}>
              {isSignUp
                ? "A few details to get you started with Adhera."
                : "Sign in to view your medications and stay connected with your care team."}
            </Text>
          </View>

          <View style={[styles.form, isSignUp && styles.signUpForm]}>
            {isSignUp && (
              <>
                <View>
                  <Text style={styles.label}>First name</Text>
                  <TextInput
                    accessibilityLabel="First name"
                    autoCapitalize="words"
                    autoComplete="given-name"
                    onChangeText={(value) => {
                      setFirstName(value);
                      setError("");
                    }}
                    placeholder="Enter your first name"
                    placeholderTextColor={colors.placeholder}
                    style={[styles.field, styles.input, styles.nameInput]}
                    value={firstName}
                  />
                </View>
                <View>
                  <Text style={styles.label}>Last name</Text>
                  <TextInput
                    accessibilityLabel="Last name"
                    autoCapitalize="words"
                    autoComplete="family-name"
                    onChangeText={(value) => {
                      setLastName(value);
                      setError("");
                    }}
                    placeholder="Enter your last name"
                    placeholderTextColor={colors.placeholder}
                    style={[styles.field, styles.input, styles.nameInput]}
                    value={lastName}
                  />
                </View>
              </>
            )}
            <View>
              <Text style={styles.label}>Phone number</Text>
              <View style={[styles.field, styles.phoneField, !isSignUp && styles.signInPhoneField]}>
                <Pressable
                  accessibilityLabel="Country code, Nigeria, plus 234"
                  accessibilityRole="button"
                  onPress={() => openNotice("country")}
                  style={({ pressed }) => [styles.countryButton, pressed && styles.pressed]}
                >
                  <Text style={styles.countryCode}>+234</Text>
                  <View style={[styles.chevron, styles.downChevron]} />
                </Pressable>
                <View style={styles.divider} />
                <TextInput
                  accessibilityLabel="Phone number"
                  autoComplete="tel"
                  inputMode="tel"
                  onChangeText={(value) => {
                    setPhone(value);
                    setError("");
                  }}
                  placeholder="Enter your phone number"
                  placeholderTextColor={colors.placeholder}
                  style={[styles.input, styles.phoneInput]}
                  value={phone}
                />
              </View>
              <Text style={[styles.supporting, styles.phoneHint]}>
                {isSignUp
                  ? "We’ll send a verification code to this number."
                  : "We’ll send you a one-time code to verify your number."}
              </Text>
              {error ? (
                <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={[styles.supporting, styles.error]}>
                  {error}
                </Text>
              ) : null}
            </View>
          </View>

          {isSignUp && (
            <Text style={[styles.supporting, styles.legal]}>
              By continuing, you acknowledge the{" "}
              <Text accessibilityRole="link" onPress={() => openNotice("privacy")} style={styles.underlined}>Privacy Notice</Text>
              {" "}and agree to the{" "}
              <Text accessibilityRole="link" onPress={() => openNotice("terms")} style={styles.underlined}>Terms of Use</Text>.
            </Text>
          )}

          <Pressable
            accessibilityRole="button"
            onPress={continueWithPhone}
            style={({ pressed }) => [
              styles.primaryButton,
              isSignUp && styles.signUpPrimary,
              pressed && styles.pressed,
            ]}
          >
            <Text style={styles.primaryLabel}>Continue</Text>
          </Pressable>

          {isSignUp ? (
            <Link href="/" dismissTo asChild>
              <Pressable style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
                <Text style={styles.secondaryLabel}>Already have an account? Sign in</Text>
              </Pressable>
            </Link>
          ) : (
            <>
              <Pressable
                accessibilityRole="link"
                onPress={() => openNotice("help")}
                style={({ pressed }) => [styles.helpLink, styles.linkTarget, pressed && styles.pressed]}
              >
                <Text style={[styles.helpLabel, styles.underlined]}>Trouble signing in?</Text>
              </Pressable>
              <Text style={styles.accountPrompt}>
                New to Adhera?{" "}
                <Link href="./sign-up" style={styles.createLink}>Create an account</Link>
              </Text>
              <View style={styles.footer}>
                <Pressable
                  accessibilityRole="link"
                  onPress={() => openNotice("privacy")}
                  style={({ pressed }) => [styles.linkTarget, pressed && styles.pressed]}
                >
                  <Text style={[styles.supporting, styles.underlined]}>Privacy notice</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <Modal
        animationType="fade"
        onRequestClose={() => setNotice(null)}
        transparent
        visible={activeNotice !== null}
      >
        {activeNotice && (
          <View style={styles.backdrop}>
            <View accessibilityViewIsModal style={styles.dialog}>
              <Text accessibilityRole="header" style={styles.headerTitle}>{activeNotice.title}</Text>
              <Text style={styles.supporting}>{activeNotice.message}</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setNotice(null)}
                style={({ pressed }) => [styles.dialogButton, styles.linkTarget, pressed && styles.pressed]}
              >
                <Text style={styles.createLink}>Done</Text>
              </Pressable>
            </View>
          </View>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: "center",
  },
  content: {
    flexGrow: 1,
    width: "100%",
    maxWidth: 480,
    paddingHorizontal: 22,
    paddingTop: 4,
    paddingBottom: 9,
  },
  header: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 50,
  },
  headerTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24,
  },
  backButton: {
    position: "absolute",
    left: 0,
    top: 0,
    width: 42,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 21,
  },
  chevron: {
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: colors.text,
    borderRadius: 1,
  },
  backChevron: {
    width: 10,
    height: 10,
    marginLeft: 3,
    transform: [{ rotate: "135deg" }],
  },
  downChevron: {
    width: 7,
    height: 7,
    marginTop: -3,
    transform: [{ rotate: "45deg" }],
  },
  intro: {
    marginTop: 55,
  },
  signUpIntro: {
    marginTop: 43,
  },
  heading: {
    color: colors.text,
    fontSize: 38,
    fontWeight: "700",
    letterSpacing: -1.4,
    lineHeight: 45,
    includeFontPadding: false,
  },
  signUpHeading: {
    fontSize: 36,
    lineHeight: 40,
  },
  lead: {
    marginTop: 10,
    color: colors.muted,
    fontSize: 17,
    lineHeight: 23,
    includeFontPadding: false,
  },
  signUpLead: {
    fontSize: 16,
    marginTop: 12,
  },
  form: {
    marginTop: 38,
    gap: 20,
  },
  signUpForm: {
    marginTop: 26,
  },
  label: {
    marginBottom: 8,
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
    includeFontPadding: false,
  },
  field: {
    minHeight: 45,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
  },
  input: {
    color: colors.text,
    fontSize: 15.5,
    paddingVertical: 10,
    includeFontPadding: false,
  },
  nameInput: {
    paddingHorizontal: 15,
  },
  phoneField: {
    flexDirection: "row",
    alignItems: "center",
  },
  signInPhoneField: {
    minHeight: 53,
    borderRadius: 16,
  },
  countryButton: {
    alignSelf: "stretch",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minWidth: 90,
    paddingHorizontal: 12,
  },
  countryCode: {
    color: colors.text,
    fontSize: 15.5,
    fontWeight: "600",
    includeFontPadding: false,
  },
  divider: {
    height: 25,
    width: 1,
    backgroundColor: colors.border,
  },
  phoneInput: {
    alignSelf: "stretch",
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 12,
  },
  supporting: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 18,
    includeFontPadding: false,
  },
  phoneHint: {
    marginTop: 11,
    marginHorizontal: 2,
  },
  error: {
    marginTop: 6,
    color: colors.error,
  },
  legal: {
    marginTop: 26,
    marginHorizontal: 2,
  },
  primaryButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 51,
    marginTop: 44,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: colors.action,
    borderRadius: 32,
  },
  signUpPrimary: {
    minHeight: 48,
    marginTop: 36,
  },
  primaryLabel: {
    color: colors.background,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24,
    includeFontPadding: false,
  },
  secondaryButton: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    marginTop: 11,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.secondary,
    borderRadius: 32,
  },
  secondaryLabel: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 20,
    textAlign: "center",
    includeFontPadding: false,
  },
  linkTarget: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  helpLink: {
    alignSelf: "center",
    marginTop: 8,
  },
  helpLabel: {
    fontSize: 15,
    lineHeight: 20,
    includeFontPadding: false,
  },
  underlined: {
    color: colors.link,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  accountPrompt: {
    marginTop: 22,
    color: colors.muted,
    fontSize: 15,
    lineHeight: 20,
    textAlign: "center",
    includeFontPadding: false,
  },
  createLink: {
    color: colors.link,
    fontSize: 15,
    fontWeight: "700",
  },
  footer: {
    flexGrow: 1,
    justifyContent: "flex-end",
    alignItems: "center",
    paddingTop: 24,
  },
  pressed: {
    opacity: 0.65,
  },
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
    backgroundColor: "#00000055",
  },
  dialog: {
    width: "100%",
    maxWidth: 360,
    gap: 12,
    padding: 20,
    borderRadius: 16,
    backgroundColor: colors.background,
  },
  dialogButton: {
    alignSelf: "flex-end",
    minWidth: 44,
  },
});

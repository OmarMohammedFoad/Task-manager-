import { useAuth } from "@/lib/authContext";
import { useRouter } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, StyleSheet, View } from "react-native";
import {
  Button,
  IconButton,
  Text,
  TextInput,
  useTheme,
} from "react-native-paper";
import Feather from "@expo/vector-icons/Feather";

export default function AuthScreen() {
  const [isSignUp, setIssSignUp] = useState<boolean>(true);
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string | null>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const theme = useTheme();
  const { signIn, signUp, user } = useAuth();
  const route = useRouter();
  const handleAuth = async () => {
    setError(""); // clear previous error

    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      setError("The password should be more than 6 characters");
      return;
    }

    if (isSignUp) {
      const signUpError = await signUp(email, password);
      if (signUpError) {
        setError(signUpError);
        return;
      }
    } else {
      const signInError = await signIn(email, password);
      if (signInError) {
        setError(signInError);
        return;
      }
      route.replace("/");
    }
  };

  const handleIsSignUp = () => {
    setIssSignUp((prev) => !prev);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS == "android" ? "height" : "padding"}
      style={styles.container}
    >
      <View>
        <Text style={styles.title} variant="headlineMedium">
          {isSignUp ? "Create Account" : "Welcome Back"}
        </Text>
        <View style={styles.inputContainer}>
          <TextInput
            label="Email"
            autoCapitalize="none"
            placeholder="enter your email please"
            mode="outlined"
            onChangeText={setEmail}
          ></TextInput>
          <View style={{ position: "relative" }}>
            <TextInput
              label="password"
              autoCapitalize="none"
              placeholder="password"
              secureTextEntry={!showPassword}
              mode="outlined"
              onChangeText={setPassword}
            ></TextInput>
            {showPassword ? (
              <IconButton
                icon={() => <Feather name="eye" size={24} color="black" />}
                size={24}
                onPress={() => {
                  setShowPassword(false);
                }}
                style={{ position: "absolute", right: 10, top: 10 }}
              />
            ) : (
              <IconButton
                icon={() => <Feather name="eye-off" size={24} color="black" />}
                size={24}
                onPress={() => {
                  setShowPassword(true);
                }}
                style={{ position: "absolute", right: 10, top: 10 }}
              />
            )}
          </View>

          {/* Display error message if exists */}
          {error && <Text style={{ color: theme.colors.error }}>{error}</Text>}
          <View>
            <Button style={styles.buttom} mode="contained" onPress={handleAuth}>
              {isSignUp ? "Sign up" : "Sign in"}
            </Button>
            <Button mode="text" onPress={handleIsSignUp}>
              {isSignUp ? "already have account ! sign in " : "Register Now"}
            </Button>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 15,
  },
  title: {
    textAlign: "center",
  },
  inputContainer: {
    display: "flex",
    gap: 3,
  },
  buttom: {
    marginTop: 15,
  },
});

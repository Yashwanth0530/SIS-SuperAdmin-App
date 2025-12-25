import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import SuperAdminNavigator from "./src/navigation/SuperAdminNavigator";

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <SuperAdminNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

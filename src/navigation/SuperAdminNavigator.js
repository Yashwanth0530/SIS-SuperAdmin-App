import { createNativeStackNavigator } from "@react-navigation/native-stack";
import SuperAdminLogin from "../screens/SuperAdminLogin";
import SuperAdminDashboard from "../screens/SuperAdminDashboard";
import ManageColleges from "../screens/ManageColleges";
import CollegeDetails from "../screens/CollegeDetails";


const Stack = createNativeStackNavigator();

const SuperAdminNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="SuperAdminLogin"
        component={SuperAdminLogin}
      />
      <Stack.Screen
        name="SuperAdminDashboard"
        component={SuperAdminDashboard}
      />
      <Stack.Screen
        name="ManageColleges"
        component={ManageColleges}
      />
      <Stack.Screen
        name="CollegeDetails"
        component={CollegeDetails}
      />

    </Stack.Navigator>
  );
};

export default SuperAdminNavigator;

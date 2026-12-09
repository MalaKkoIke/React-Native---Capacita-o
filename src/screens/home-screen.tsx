import { View, ScrollView, Platform, KeyboardAvoidingView, Text, Pressable } from 'react-native';
import { useHeaderHeight } from '@react-navigation/elements';
import { viewContainer, viewGradient, } from '../styles/main-styles'
import { sairConta } from '../services/auth';

export function HomeScreen(){

    const headerHeight = useHeaderHeight();

    return (

        <View style={viewGradient.container}
        >
            <KeyboardAvoidingView 
                style={viewContainer.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={headerHeight}
                >
            <ScrollView style={viewContainer.container}
                contentContainerStyle={viewContainer.content}
                keyboardShouldPersistTaps="handled"
                >
                <Text>Teste
                <Pressable onPress={() => sairConta()}>
                <Text>Sair</Text>
                </Pressable>
                </Text>
            </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
}
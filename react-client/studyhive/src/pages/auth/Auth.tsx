import { useState } from "react";
import { BookOpen } from "lucide-react"
import RegisterForm from "./partials/RegistrationForm";
import LoginForm from "./partials/LoginForm";

const Auth: React.FC = () => {
    const [isLogin, setIsLogin] = useState(true);

    return <>
        <div className="min-h-screen w-full bg-white flex flex-col md:flex-row">
            <div className="w-full md:w-6/12 bg-sky-500 p-8 text-white flex flex-col justify-center">
                <div className="text-center mb-8">
                    <div className="flex justify-center mb-6">
                        <div className="bg-white/20 p-4 rounded-full">
                            <BookOpen className="size-10" />
                        </div>
                    </div>
                    <h1 className="text-2xl font-bold mb-2">Welcome to STUDY HIVE</h1>
                    <p>A Place of Excellent Learning and Impact</p>
                </div>
                <div className="mt-10 text-center">
                    <p className="text-sm opacity-80">Explore and Join fellow Learners and Creators</p>
                </div>
            </div>

            <div className="w-full md:w-6/12 flex p-8 justify-center items-center">
                {isLogin ? (
                    <div className="w-full md:w-100">
                        <LoginForm onSwitch={() => setIsLogin(false)} />
                    </div>
                ) : (
                    <div className="w-full md:w-100">
                        <RegisterForm onSwitch={() => setIsLogin(true)} />
                    </div>
                )}
            </div>
        </div>
    </>
}

export default Auth;
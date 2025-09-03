import { useState } from "react";
import { refreshMe } from "@/lib/session";
import { useToast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

export default function AuthModals({ open, onOpenChange, mode = "login" }) {
  const [activeMode, setActiveMode] = useState(mode);

  const switchTo = (target) => {
    setActiveMode(target);
    onOpenChange?.(true);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="p-0">
        {activeMode === "login" ? (
          <LoginForm
            onSwitchRegister={() => switchTo("register")}
            onSuccess={() => onOpenChange?.(false)}
          />
        ) : (
          <RegisterForm
            onSwitchLogin={() => switchTo("login")}
            onSuccess={() => onOpenChange?.(false)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

function LoginForm({ onSwitchRegister, onSuccess }) {
  const { push } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState({ usernameOrEmail: "", password: "" });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { authLogin } = await import("@/lib/api.js");
      await authLogin(values);
      await refreshMe();
      onSuccess?.();
      push("Logged in successfully", "success");
    } catch (err) {
      setError(err.message || "Login failed");
      push(err.message || "Login failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <DialogHeader className="mb-4">
        <DialogTitle>Login</DialogTitle>
        <DialogDescription>
          Login with your username or email and password
        </DialogDescription>
      </DialogHeader>
      <form className="space-y-4" onSubmit={submit}>
        <div className="space-y-2">
          <Label htmlFor="usernameOrEmail">Username or Email</Label>
          <Input
            id="usernameOrEmail"
            type="text"
            placeholder="john or john@email.com"
            value={values.usernameOrEmail}
            onChange={(e) =>
              setValues((v) => ({ ...v, usernameOrEmail: e.target.value }))
            }
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            value={values.password}
            onChange={(e) =>
              setValues((v) => ({ ...v, password: e.target.value }))
            }
          />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <DialogFooter className="mt-2">
          <Button
            disabled={loading}
            className="bg-black text-white hover:bg-gray-800 w-full"
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </DialogFooter>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Are you new?{" "}
        <button
          type="button"
          className="font-medium text-black underline"
          onClick={onSwitchRegister}
        >
          Register here
        </button>
      </p>
    </div>
  );
}

function RegisterForm({ onSwitchLogin, onSuccess }) {
  const { push } = useToast();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [values, setValues] = useState({
    username: "",
    name: "",
    email: "",
    phone: "",
    city: "",
    address: "",
    password: "",
    confirmPassword: "",
  });

  const submit = async (e) => {
    e.preventDefault();
    if (values.password !== values.confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { authRegister } = await import("@/lib/api.js");
      await authRegister(values);
      await refreshMe();
      onSuccess?.();
      push("Account created successfully", "success");
    } catch (err) {
      setError(err.message || "Registration failed");
      push(err.message || "Registration failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-h-[80vh] overflow-auto">
      <DialogHeader className="mb-4">
        <DialogTitle>Register</DialogTitle>
        <DialogDescription>Create your account</DialogDescription>
      </DialogHeader>
      <form className="space-y-4" onSubmit={submit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              type="text"
              placeholder="john"
              value={values.username}
              onChange={(e) =>
                setValues((v) => ({ ...v, username: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              type="text"
              placeholder="John Doe"
              value={values.name}
              onChange={(e) =>
                setValues((v) => ({ ...v, name: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="john@email.com"
              value={values.email}
              onChange={(e) =>
                setValues((v) => ({ ...v, email: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="0771234567"
              value={values.phone}
              onChange={(e) =>
                setValues((v) => ({ ...v, phone: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="city">Enter the City</Label>
            <Input
              id="city"
              type="text"
              placeholder="Colombo"
              value={values.city}
              onChange={(e) =>
                setValues((v) => ({ ...v, city: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              type="text"
              placeholder="123 Main St"
              value={values.address}
              onChange={(e) =>
                setValues((v) => ({ ...v, address: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={values.password}
              onChange={(e) =>
                setValues((v) => ({ ...v, password: e.target.value }))
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={values.confirmPassword}
              onChange={(e) =>
                setValues((v) => ({ ...v, confirmPassword: e.target.value }))
              }
            />
          </div>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <DialogFooter className="mt-2">
          <Button
            disabled={loading}
            className="bg-black text-white hover:bg-gray-800 w-full"
          >
            {loading ? "Creating..." : "Create account"}
          </Button>
        </DialogFooter>
      </form>
      <p className="mt-4 text-sm text-gray-600">
        Already have an account?{" "}
        <button
          type="button"
          className="font-medium text-black underline"
          onClick={onSwitchLogin}
        >
          Login here
        </button>
      </p>
    </div>
  );
}

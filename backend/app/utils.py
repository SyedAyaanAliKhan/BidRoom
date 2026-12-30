from passlib.context import CryptContext

pwd_context = CryptContext(schemes = ['bcrypt'], deprecated = 'auto')

def hash_pass(password: str):
    return pwd_context.hash(password)

def verify_pass(original_pass, hashed_pass):
    return pwd_context.verify(original_pass, hashed_pass)
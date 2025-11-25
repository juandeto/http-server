function VehicleRegistry(patent, insurance) {
  this.patent = patent;
  this.insurance = insurance;

  this.getFullDetails = () => {
    return {
      patent: this.patent,
      insurance: this.insurance,
    };
  };
}

function Car(brand) {
  //   if (!(this instanceof Car)) return new Car(...arguments);
  VehicleRegistry.call(this, 'ABC123', 'INS-456789');

  this.brand = brand;

  this.drive = () => {
    console.log('Driving a ' + this.brand);
  };

  this.stop = () => {
    console.log('Stopping a ' + this.brand);
  };
}

Object.setPrototypeOf(Car.prototype, VehicleRegistry.prototype);
Car.prototype.constructor = Car;

const car = new Car('Toyota');
car.drive();
car.stop();

console.log(car.getFullDetails());
console.log(car.__proto__ === Car.prototype); // true
console.log(Object.getPrototypeOf(car.__proto__) === VehicleRegistry.prototype); // true
console.log(car.__proto__ === VehicleRegistry.prototype); // false
